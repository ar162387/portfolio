"""Checks for the private boundary and bounded prototype sessions; no Gemini calls."""
import asyncio
from unittest.mock import AsyncMock, Mock

import pytest
from fastapi.testclient import TestClient

import server
from bot import (
    ReliableGeminiLiveService,
    _env_seconds,
    _turn_message_id,
    create_worker,
    system_prompt,
)
from dashboard_store import claim_greeting, conversation_messages
from calendar_tools import (
    CalConfig,
    _future_iso_timestamp,
    _valid_date_range,
    _valid_timezone,
    calendar_tools_from_env,
)
from pipecat.transports.smallwebrtc.connection import SmallWebRTCConnection


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setenv("VOICE_AGENT_TOKEN", "test-token")
    monkeypatch.setenv("GOOGLE_API_KEY", "test-key")
    server.starts.clear()
    server.sessions.clear()
    server.voice_conversations.clear()
    server.live_workers.clear()
    server.typed_input_ids.clear()
    server.typed_input_locks.clear()
    server.voice_handoff_locks.clear()
    server.pending = 0
    with TestClient(server.app) as test_client:
        yield test_client


AUTH = {"Authorization": "Bearer test-token"}
OFFER = {"sdp": "test", "type": "offer", "studio_knowledge": {"name": "Studio", "email": "test@example.com", "services": []}}


def test_private_health(client):
    assert client.get("/health").status_code == 401
    assert client.get("/health", headers=AUTH).status_code == 200


def test_private_ephemeral_turn_credentials(client, monkeypatch):
    assert client.get("/ice").status_code == 401
    monkeypatch.setenv("TURN_HOST", "voice.example.com")
    monkeypatch.setenv("TURN_SHARED_SECRET", "test-turn-secret")
    payload = client.get("/ice", headers=AUTH).json()["ice_servers"][0]
    assert payload["username"].endswith(":website")
    assert payload["credential"]
    assert payload["urls"] == [
        "turn:voice.example.com:3478?transport=udp",
        "turn:voice.example.com:3478?transport=tcp",
    ]


def test_browser_observed_assistant_transcript_is_idempotent(client):
    credentials = client.post("/session", json={"channel": "voice"}, headers=AUTH).json()
    payload = {
        "conversation_id": credentials["conversation_id"],
        "session_token": credentials["session_token"],
        "message_id": "voice-assistant:test-turn",
        "text": "How many enquiries do you receive each week?",
        "interrupted": False,
    }
    first = client.post("/transcript", json=payload, headers=AUTH)
    duplicate = client.post("/transcript", json=payload, headers=AUTH)

    assert first.json() == {"ok": True, "saved": True}
    assert duplicate.json() == {"ok": True, "saved": False}
    messages = conversation_messages(credentials["conversation_id"])
    assert [item["text"] for item in messages] == [payload["text"]]


def test_text_only_backend_is_not_exposed(client):
    assert client.post("/message", headers=AUTH, json={}).status_code == 404
    assert client.post("/message/stream", headers=AUTH, json={}).status_code == 404


def test_typed_input_is_acknowledged_and_injected_once_into_live_voice_worker(client):
    credentials = client.post("/session", json={"channel": "voice"}, headers=AUTH).json()
    worker = Mock(
        rtvi=Mock(interrupt_bot=AsyncMock()),
        flush_pipeline=AsyncMock(return_value=True),
        queue_frames=AsyncMock(),
    )
    live_service = Mock(send_text_reliably=AsyncMock())
    server.live_workers[credentials["conversation_id"]] = ("pc", worker, live_service)
    payload = {
        "conversation_id": credentials["conversation_id"],
        "session_token": credentials["session_token"],
        "message_id": "voice-user:typed-turn",
        "text": "Tomorrow at 7 pm",
    }

    first = client.post("/input", json=payload, headers=AUTH)
    duplicate = client.post("/input", json=payload, headers=AUTH)

    assert first.json() == {"ok": True, "accepted": True}
    assert duplicate.json() == {"ok": True, "accepted": False}
    worker.rtvi.interrupt_bot.assert_awaited_once()
    assert worker.flush_pipeline.await_count == 2
    worker.queue_frames.assert_awaited_once()
    live_service.send_text_reliably.assert_awaited_once_with(payload["text"])
    frame = worker.queue_frames.await_args.args[0][0]
    assert frame.messages == [{"role": "user", "content": payload["text"]}]
    assert frame.run_llm is False
    stored = server.conversation_messages(credentials["conversation_id"])
    assert [(item["role"], item["text"], item["message_id"], item["delivery_state"]) for item in stored] == [
        ("user", payload["text"], payload["message_id"], "completed")
    ]


def test_typed_input_is_not_acknowledged_while_live_model_is_recovering(client):
    credentials = client.post("/session", json={"channel": "voice"}, headers=AUTH).json()
    worker = Mock(
        rtvi=Mock(interrupt_bot=AsyncMock()),
        flush_pipeline=AsyncMock(return_value=True),
        queue_frames=AsyncMock(),
    )
    live_service = Mock(send_text_reliably=AsyncMock(side_effect=TimeoutError()))
    server.live_workers[credentials["conversation_id"]] = ("pc", worker, live_service)

    response = client.post("/input", json={
        "conversation_id": credentials["conversation_id"],
        "session_token": credentials["session_token"],
        "message_id": "voice-user:recovering",
        "text": "Tomorrow at 7 pm",
    }, headers=AUTH)

    assert response.status_code == 409
    assert "voice-user:recovering" not in server.typed_input_ids.get(
        credentials["conversation_id"], []
    )


def test_typed_input_requires_an_active_voice_worker(client):
    credentials = client.post("/session", json={"channel": "voice"}, headers=AUTH).json()
    response = client.post("/input", json={
        "conversation_id": credentials["conversation_id"],
        "session_token": credentials["session_token"],
        "message_id": "voice-user:no-worker",
        "text": "Tomorrow at 7 pm",
    }, headers=AUTH)

    assert response.status_code == 409


def test_greeting_can_only_be_claimed_once(client):
    credentials = client.post("/session", json={"channel": "voice"}, headers=AUTH).json()
    conversation_id = credentials["conversation_id"]
    assert claim_greeting(conversation_id, True)
    assert not claim_greeting(conversation_id, True)


def test_audio_configuration_error_is_permanent():
    service = Mock(push_error=AsyncMock())

    async def check():
        result = await ReliableGeminiLiveService._handle_connection_error(
            service, RuntimeError("1007 CONTENT_TYPE_AUDIO rejected")
        )
        assert result is False
        service.push_error.assert_awaited_once()
        assert service.push_error.await_args.kwargs["force_treat_as_permanent"] is True

    asyncio.run(check())


def test_audio_configuration_close_code_is_permanent():
    service = Mock(push_error=AsyncMock())
    error = RuntimeError()
    error.rcvd = Mock(code=1007, reason="")
    error.sent = None

    async def check():
        result = await ReliableGeminiLiveService._handle_connection_error(service, error)
        assert result is False
        service.push_error.assert_awaited_once()

    asyncio.run(check())


def test_transient_live_failures_stop_after_second_attempt():
    service = Mock(push_error=AsyncMock(), _consecutive_failures=0)

    async def check():
        first = await ReliableGeminiLiveService._handle_connection_error(
            service, RuntimeError("temporary")
        )
        second = await ReliableGeminiLiveService._handle_connection_error(
            service, RuntimeError("temporary")
        )
        assert first is True
        assert second is False
        service.push_error.assert_awaited_once()

    asyncio.run(check())


def test_reliable_typed_input_waits_for_and_uses_gemini_realtime_stream():
    session = Mock(send_realtime_input=AsyncMock())
    service = Mock(
        _studio_text_send_lock=asyncio.Lock(),
        _disconnecting=False,
        _session=session,
        _ready_for_realtime_input=True,
        _handle_send_error=AsyncMock(),
    )

    asyncio.run(ReliableGeminiLiveService.send_text_reliably(service, "Typed turn"))

    session.send_realtime_input.assert_awaited_once_with(text="Typed turn")
    service._handle_send_error.assert_not_awaited()


def test_reliable_typed_input_rejects_when_gemini_stream_is_not_ready():
    service = Mock(
        _studio_text_send_lock=asyncio.Lock(),
        _disconnecting=True,
        _session=None,
        _ready_for_realtime_input=False,
    )

    with pytest.raises(TimeoutError):
        asyncio.run(ReliableGeminiLiveService.send_text_reliably(
            service, "Typed turn", timeout=0.01
        ))


def test_voice_recovery_restores_history_without_replaying_last_turn(monkeypatch):
    connection = Mock(pc_id="recovery", disconnect=AsyncMock(), is_connected=Mock(return_value=True))
    history = [{
        "role": "user", "text": "I am a dentist", "message_id": "voice-user",
        "delivery_state": "completed", "interrupted": False,
    }]
    bot = AsyncMock()
    monkeypatch.setattr(server, "start_conversation", Mock(return_value="conversation"))
    monkeypatch.setattr(server, "conversation_messages", Mock(return_value=history))
    monkeypatch.setattr(server, "greeting_available", Mock(return_value=False))
    monkeypatch.setattr(server, "run_bot", bot)
    monkeypatch.setenv("GEMINI_LIVE_MODEL", "gemini-3.8-live")
    offer = server.Offer(**{**OFFER, "recovery_attempt": 1, "greet": False})

    asyncio.run(server.serve_session(connection, offer))

    assert bot.await_args.kwargs["model"] == "gemini-3.8-live"
    assert bot.await_args.kwargs["history"] == history
    assert bot.await_args.kwargs["resume"] is False
    assert bot.await_args.kwargs["greet"] is False


def test_voice_recovery_without_saved_turns_does_not_replay_greeting(monkeypatch):
    connection = Mock(pc_id="recovery-empty", disconnect=AsyncMock(), is_connected=Mock(return_value=True))
    bot = AsyncMock()
    monkeypatch.setattr(server, "attach_transport", Mock(return_value=True))
    monkeypatch.setattr(server, "conversation_messages", Mock(return_value=[]))
    monkeypatch.setattr(server, "greeting_available", Mock(return_value=False))
    monkeypatch.setattr(server, "run_bot", bot)
    offer = server.Offer(**{
        **OFFER,
        "conversation_id": "conversation",
        "session_token": "token",
        "recovery_attempt": 1,
        "greet": False,
    })
    monkeypatch.setattr(server, "_verify_session_token", Mock(return_value=True))

    asyncio.run(server.serve_session(connection, offer))

    assert bot.await_args.kwargs["greet"] is False
    assert bot.await_args.kwargs["resume"] is False


def test_first_typed_turn_does_not_trigger_opening_greeting(monkeypatch):
    connection = Mock(pc_id="first-text", disconnect=AsyncMock(), is_connected=Mock(return_value=True))
    bot = AsyncMock()
    claim = Mock(return_value=False)
    monkeypatch.setattr(server, "start_conversation", Mock(return_value="conversation"))
    monkeypatch.setattr(server, "conversation_messages", Mock(return_value=[]))
    monkeypatch.setattr(server, "greeting_available", claim)
    monkeypatch.setattr(server, "run_bot", bot)
    offer = server.Offer(**{**OFFER, "channel": "text", "greet": False})

    asyncio.run(server.serve_session(connection, offer))

    claim.assert_called_once_with("conversation", False)
    assert bot.await_args.kwargs["greet"] is False


def test_suppressed_opening_prompt_answers_first_typed_message_directly():
    prompt = system_prompt(OFFER["studio_knowledge"], opening_required=False)

    assert "opening is suppressed" in prompt
    assert "Never say or paraphrase" in prompt


def test_voice_turn_message_ids_are_stable_and_fit_database_column():
    first = _turn_message_id("conversation-id", "assistant", "2026-09-18T21:28:22.653Z")
    second = _turn_message_id("conversation-id", "assistant", "2026-09-18T21:28:22.653Z")

    assert first == second
    assert len(first) <= 80


def test_replacement_voice_session_cancels_previous_before_start(monkeypatch):
    stopped = asyncio.Event()

    async def running_session(connection, _body):
        try:
            await asyncio.Event().wait()
        finally:
            stopped.set()

    monkeypatch.setattr(server, "serve_session", running_session)
    body = server.Offer(**{
        **OFFER,
        "conversation_id": "conversation",
        "session_token": "token",
    })
    first = Mock(pc_id="first", disconnect=AsyncMock())
    second = Mock(pc_id="second", disconnect=AsyncMock())

    async def check():
        server.sessions.clear()
        server.voice_conversations.clear()
        server.voice_handoff_locks.clear()
        await server._start_voice_session(first, body)
        first_task = server.voice_conversations["conversation"][1]
        await asyncio.sleep(0)
        await server._start_voice_session(second, body)
        assert first_task.cancelled()
        assert stopped.is_set()
        first.disconnect.assert_awaited_once()
        assert list(server.sessions) == ["second"]
        second_task = server.voice_conversations["conversation"][1]
        second_task.cancel()
        await asyncio.gather(second_task, return_exceptions=True)

    asyncio.run(check())


def test_missing_key(client, monkeypatch):
    monkeypatch.delenv("GOOGLE_API_KEY")
    assert client.get("/health", headers=AUTH).status_code == 503
    assert client.post("/api/offer", json=OFFER, headers=AUTH).status_code == 503


def test_rejects_malformed_and_unknown_sessions(client):
    assert client.post("/api/offer", json={**OFFER, "type": "answer"}, headers=AUTH).status_code == 422
    assert client.post("/api/offer", json={**OFFER, "pc_id": "unknown"}, headers=AUTH).status_code == 400
    assert client.patch("/api/offer", json={"pc_id": "unknown", "candidates": []}, headers=AUTH).status_code == 404


def test_capacity_blocks_before_connection(client, monkeypatch):
    monkeypatch.setenv("MAX_VOICE_SESSIONS", "1")
    server.pending = 1
    negotiate = AsyncMock()
    monkeypatch.setattr(server.handler, "handle_web_request", negotiate)
    assert client.post("/api/offer", json=OFFER, headers=AUTH).status_code == 429
    negotiate.assert_not_called()
    server.pending = 0


@pytest.mark.parametrize("failure", ["start", "end", "model"])
def test_session_failures_release_capacity(monkeypatch, failure):
    connection = Mock(pc_id="cleanup", disconnect=AsyncMock())
    monkeypatch.setattr(server, "start_conversation", Mock(
        return_value="conversation", side_effect=RuntimeError() if failure == "start" else None,
    ))
    monkeypatch.setattr(server, "end_conversation", Mock(
        side_effect=RuntimeError() if failure == "end" else None,
    ))
    monkeypatch.setattr(server, "run_bot", AsyncMock(
        side_effect=RuntimeError() if failure == "model" else None,
    ))

    async def check():
        task = asyncio.create_task(server.serve_session(connection, server.Offer(**OFFER)))
        server.sessions[connection.pc_id] = task
        await task
        assert connection.pc_id not in server.sessions
        connection.disconnect.assert_awaited_once()

    asyncio.run(check())


@pytest.mark.parametrize("connected", [False, True])
def test_watchdog_releases_stalled_and_overlong_sessions(monkeypatch, connected):
    connection = Mock(pc_id="watchdog", disconnect=AsyncMock(), is_connected=Mock(return_value=connected))
    cancelled = []

    async def stalled_worker(*args, **kwargs):
        try:
            await asyncio.Event().wait()
        finally:
            cancelled.append(True)

    monkeypatch.setattr(server, "start_conversation", Mock(return_value="conversation"))
    monkeypatch.setattr(server, "end_conversation", Mock())
    monkeypatch.setattr(server, "run_bot", stalled_worker)
    monkeypatch.setattr(server, "_env_seconds", lambda name, *args:
                        0 if connected or name == "CONNECT_TIMEOUT_SECONDS" else 300)

    async def check():
        task = asyncio.create_task(server.serve_session(connection, server.Offer(**OFFER)))
        server.sessions[connection.pc_id] = task
        await asyncio.wait_for(task, 2)
        assert cancelled == [True]
        assert connection.pc_id not in server.sessions
        connection.disconnect.assert_awaited_once()

    asyncio.run(check())


def test_transport_fields_and_rate_limit(client, monkeypatch):
    negotiate = AsyncMock(return_value={"sdp": "answer", "type": "answer", "pc_id": "test"})
    monkeypatch.setattr(server.handler, "handle_web_request", negotiate)
    for _ in range(10):
        assert client.post("/api/offer", json=OFFER, headers=AUTH).status_code == 200
    assert server.pending == 0
    assert client.post("/api/offer", json=OFFER, headers=AUTH).status_code == 429
    assert negotiate.call_args.args[0].sdp == "test"


def test_pipeline_uses_installed_api(client):
    async def check():
        connection = SmallWebRTCConnection()
        worker = create_worker(connection, OFFER["studio_knowledge"])
        assert worker.rtvi is not None
        await connection.disconnect()
    asyncio.run(check())
    assert "NO booking" in system_prompt(OFFER["studio_knowledge"])


def test_sales_prompt_is_scoped_and_truthful():
    prompt = system_prompt(OFFER["studio_knowledge"])
    assert "friendly, professional website receptionist" in prompt
    assert "two offers" in prompt
    assert "Do not volunteer that you are an AI" in prompt
    assert "If directly asked whether you" in prompt
    assert "are a bot, AI, or human" in prompt
    assert "trivia, news, politics" in prompt.replace("\n", " ")
    assert "NO booking" in prompt


def test_bad_silence_timeout_falls_back(monkeypatch):
    monkeypatch.setenv("SILENCE_TIMEOUT_SECONDS", "not-a-number")
    assert _env_seconds("SILENCE_TIMEOUT_SECONDS", 90, 15) == 90
    monkeypatch.setenv("SILENCE_TIMEOUT_SECONDS", "2")
    assert _env_seconds("SILENCE_TIMEOUT_SECONDS", 90, 15) == 15


def test_calendar_config_requires_key_and_event(monkeypatch):
    monkeypatch.delenv("CAL_API_KEY", raising=False)
    assert CalConfig.from_env() is None
    monkeypatch.setenv("CAL_API_KEY", "cal_test")
    monkeypatch.setenv("CAL_USERNAME", "studio")
    monkeypatch.setenv("CAL_EVENT_TYPE_SLUG", "discovery")
    monkeypatch.delenv("CAL_EVENT_TYPE_ID", raising=False)
    assert CalConfig.from_env().event_params() == {
        "username": "studio", "eventTypeSlug": "discovery"
    }
    tools = calendar_tools_from_env()
    assert tools is not None
    assert [tool.name for tool in tools.standard_tools] == [
        "check_appointment_availability", "create_appointment"
    ]


def test_calendar_input_guards():
    today = __import__("datetime").date.today().isoformat()
    assert _valid_date_range(today, today)
    assert not _valid_date_range("bad", today)
    assert not _future_iso_timestamp("2020-01-01T00:00:00Z")
    assert _valid_timezone("America/Chicago")
    assert not _valid_timezone("Central Time")



def test_booking_prompt_changes_with_tool_availability():
    disabled = system_prompt(OFFER["studio_knowledge"])
    enabled = system_prompt(OFFER["studio_knowledge"], booking_enabled=True)
    assert "NO booking" in disabled
    assert "calendar tools are available" in enabled
    assert "booking_uid" in enabled
    assert "Most of Texas is America/Chicago" in enabled


def test_concurrent_greeting_claims_have_exactly_one_winner(client):
    from concurrent.futures import ThreadPoolExecutor
    from dashboard_store import greeting_available
    conversation_id = client.post('/session', json={'channel': 'voice'}, headers=AUTH).json()['conversation_id']
    assert greeting_available(conversation_id, True)
    assert greeting_available(conversation_id, True)  # Failed handshakes do not consume it.
    with ThreadPoolExecutor(max_workers=8) as pool:
        assert sum(pool.map(lambda _: claim_greeting(conversation_id, True), range(8))) == 1
    assert not greeting_available(conversation_id, True)


def test_opening_is_claimed_at_ready_and_never_repeated_after_recovery(client):
    from dashboard_store import greeting_available
    conversation_id = client.post('/session', json={'channel': 'voice'}, headers=AUTH).json()['conversation_id']

    async def check():
        connection = SmallWebRTCConnection()
        worker = create_worker(connection, OFFER['studio_knowledge'], conversation_id=conversation_id)
        worker.queue_frames = AsyncMock()
        worker.rtvi.send_server_message = AsyncMock()
        assert greeting_available(conversation_id, True)
        ready = worker.rtvi._event_handlers['on_client_ready'].handlers[-1]
        await ready(worker.rtvi)
        await ready(worker.rtvi)
        worker.queue_frames.assert_awaited_once()
        worker.rtvi.send_server_message.assert_awaited_once_with({'type': 'voice-opening', 'committed': True})
        frame = worker.queue_frames.await_args.args[0][0]
        assert 'exact opening' in frame.context.get_messages()[-1]['content']
        assert not greeting_available(conversation_id, True)
        recovered = create_worker(connection, OFFER['studio_knowledge'], greet=True, conversation_id=conversation_id)
        recovered.queue_frames = AsyncMock()
        recovered.rtvi.send_server_message = AsyncMock()
        ready_again = recovered.rtvi._event_handlers['on_client_ready'].handlers[-1]
        await ready_again(recovered.rtvi)
        assert recovered.studio_live_service._inference_on_context_initialization is False
        assert recovered.queue_frames.await_args.args[0][0].context.get_messages() == []
        recovered.rtvi.send_server_message.assert_awaited_once_with({'type': 'voice-opening', 'committed': False})
        await connection.disconnect()

    asyncio.run(check())


def test_greeting_cannot_be_claimed_for_ended_conversation(client):
    credentials = client.post('/session', json={'channel': 'voice'}, headers=AUTH).json()
    client.post('/session/end', json={**credentials, 'reason': 'client_ended'}, headers=AUTH)
    assert not claim_greeting(credentials['conversation_id'], True)


def test_lost_input_ack_is_deduplicated_after_worker_and_memory_are_gone(client):
    credentials = client.post('/session', json={'channel': 'voice'}, headers=AUTH).json()
    service = Mock(send_text_reliably=AsyncMock())
    worker = Mock(rtvi=Mock(interrupt_bot=AsyncMock()), flush_pipeline=AsyncMock(return_value=True), queue_frames=AsyncMock())
    server.live_workers[credentials['conversation_id']] = ('pc', worker, service)
    payload = {**credentials, 'message_id': 'voice-user:lost-ack', 'text': 'Tell me about your CRM'}
    assert client.post('/input', json=payload, headers=AUTH).json()['accepted'] is True
    server.live_workers.clear()
    server.typed_input_ids.clear()
    assert client.post('/input', json=payload, headers=AUTH).json() == {'ok': True, 'accepted': False}
    service.send_text_reliably.assert_awaited_once()


def test_stalled_input_flush_has_a_finite_deadline(client, monkeypatch):
    monkeypatch.setenv('VOICE_INPUT_TIMEOUT_SECONDS', '0.05')
    credentials = client.post('/session', json={'channel': 'voice'}, headers=AUTH).json()
    async def hanging_flush():
        await asyncio.Event().wait()
    worker = Mock(rtvi=Mock(interrupt_bot=AsyncMock()), flush_pipeline=hanging_flush, queue_frames=AsyncMock())
    service = Mock(send_text_reliably=AsyncMock())
    server.live_workers[credentials['conversation_id']] = ('pc', worker, service)
    response = client.post('/input', json={**credentials, 'message_id': 'voice-user:hanging', 'text': 'Hello'}, headers=AUTH)
    assert response.status_code == 504
    service.send_text_reliably.assert_not_awaited()


def _contact(**changes):
    return {"message_id": str(__import__("uuid").uuid4()), "visitor": "v" * 64, "need": "A website",
            "text": "I run a garage.", "name": "Sam", "reply_to": "sam@example.com", **changes}


@pytest.fixture
def contact_store(client):
    """Keep every form message made here out of the local dashboard."""
    from dashboard_store import Conversation, ConversationMessage, SessionLocal
    server.contact_times.clear()
    made = []
    yield made
    with SessionLocal.begin() as db:
        for message_id in made:
            db.query(ConversationMessage).filter_by(conversation_id=message_id).delete()
            db.query(Conversation).filter_by(id=message_id).delete()
    server.contact_times.clear()


def test_contact_is_private_saved_once_and_listed_as_a_lead(client, contact_store, monkeypatch):
    from dashboard_store import get_conversation
    monkeypatch.setenv("CONTACT_EMAIL_TO", "")
    body = _contact()
    contact_store.append(body["message_id"])
    assert client.post("/contact", json=body).status_code == 401
    for _ in range(2):
        assert client.post("/contact", headers=AUTH, json=body).json() == {"ok": True}
    lead = get_conversation(body["message_id"])
    assert (lead["channel"], lead["contact_name"], lead["contact_email"]) == ("form", "Sam", "sam@example.com")
    assert lead["offer_interest"] == "A website" and len(lead["messages"]) == 1
    assert "I run a garage." in lead["messages"][0]["text"]


def test_contact_accepts_a_phone_number_and_rejects_no_way_to_reply(client, contact_store, monkeypatch):
    from dashboard_store import get_conversation
    monkeypatch.setenv("CONTACT_EMAIL_TO", "")
    body = _contact(reply_to="+44 7700 900123")
    contact_store.append(body["message_id"])
    assert client.post("/contact", headers=AUTH, json=body).status_code == 200
    assert get_conversation(body["message_id"])["contact_phone"] == "+44 7700 900123"
    for bad in ({"reply_to": "call me"}, {"reply_to": "a@b"}, {"reply_to": "12345"}, {"name": "  "}, {"message_id": "1"}):
        assert client.post("/contact", headers=AUTH, json=_contact(**bad)).status_code == 422


def test_contact_limits_one_visitor_without_blocking_others(client, contact_store, monkeypatch):
    monkeypatch.setenv("CONTACT_EMAIL_TO", "")
    codes = []
    for visitor in ["a" * 64] * 6 + ["b" * 64]:
        body = _contact(visitor=visitor)
        contact_store.append(body["message_id"])
        codes.append(client.post("/contact", headers=AUTH, json=body).status_code)
    assert codes == [200] * 5 + [429, 200]


def test_contact_email_copy_is_optional_and_replies_to_the_visitor(client, contact_store, monkeypatch):
    sent = []

    class Mail:
        def __init__(self, **_): pass
        async def __aenter__(self): return self
        async def __aexit__(self, *_): return False
        async def post(self, url, json, headers):
            sent.append((url, json, headers))
            raise server.httpx.ConnectError("offline")

    monkeypatch.setattr(server.httpx, "AsyncClient", Mail)
    monkeypatch.setenv("RESEND_API_KEY", "test")
    monkeypatch.setenv("CONTACT_EMAIL_FROM", "site@example.com")
    monkeypatch.setenv("CONTACT_EMAIL_TO", "owner@example.com")
    body = _contact(name="Sam\nBcc: x")
    contact_store.append(body["message_id"])
    # A failed email never loses the saved message.
    assert client.post("/contact", headers=AUTH, json=body).status_code == 200
    assert sent[0][1]["reply_to"] == "sam@example.com" and "\n" not in sent[0][1]["subject"]
