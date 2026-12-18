"""Voice delivery settings must match the selected Cardiff audition."""
import asyncio
from unittest.mock import AsyncMock
from google.genai import types
from pipecat.services.google.gemini_live.llm import GeminiLiveLLMService
from bot import ReliableGeminiLiveService, VOICE_DELIVERY_INSTRUCTION, system_prompt


def test_voice_and_cardiff_delivery_lead_the_system_prompt():
    prompt = system_prompt({}, booking_enabled=True)
    assert prompt.startswith(VOICE_DELIVERY_INSTRUCTION + '\n\n')
    assert 'Cardiff Welsh English' in VOICE_DELIVERY_INSTRUCTION
    assert 'friendly, professional receptionist' in VOICE_DELIVERY_INSTRUCTION
    assert 'little playful' not in prompt
    assert 'turn missed leads' not in prompt
    assert 'Appointments last 30 minutes' in prompt
    assert 'Ask for explicit confirmation.' in prompt


def test_native_voice_configuration_removes_us_override_and_preserves_tools(monkeypatch):
    parent = AsyncMock()
    monkeypatch.setattr(GeminiLiveLLMService, '_connection_task_handler', parent)
    service = object.__new__(ReliableGeminiLiveService)
    service._settings = GeminiLiveLLMService.Settings(model='gemini-4-live')
    config = types.LiveConnectConfig(
        enable_affective_dialog=True,
        generation_config=types.GenerationConfig(
            response_modalities=['AUDIO'], max_output_tokens=4096, temperature=0.7,
            speech_config=types.SpeechConfig(language_code='en-US',voice_config=types.VoiceConfig(
                prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name='Sulafat')))),
        system_instruction='Cardiff delivery and booking rules',
        tools=[types.Tool(function_declarations=[types.FunctionDeclaration(name='check_appointment_availability',description='Check real slots')])],
        realtime_input_config=types.RealtimeInputConfig(automatic_activity_detection=types.AutomaticActivityDetection(disabled=True)))
    asyncio.run(service._connection_task_handler(config))
    sent = parent.call_args.kwargs['config']
    assert sent.speech_config.voice_config.prebuilt_voice_config.voice_name == 'Sulafat'
    assert sent.speech_config.language_code is None
    assert sent.max_output_tokens == 4096
    assert sent.temperature == 0.7
    assert sent.enable_affective_dialog is None
    assert sent.generation_config is None
    assert sent.response_modalities == [types.Modality.AUDIO]
    assert sent.tools[0].function_declarations[0].name == 'check_appointment_availability'
    assert sent.realtime_input_config.automatic_activity_detection.disabled is True
    assert sent.system_instruction == 'Cardiff delivery and booking rules'


def test_live_four_uses_realtime_turns(monkeypatch):
    from bot import create_live_service
    from pipecat.adapters.schemas.tools_schema import ToolsSchema

    monkeypatch.delenv('GEMINI_LIVE_MODEL', raising=False)
    monkeypatch.setenv('GOOGLE_API_KEY', 'test')
    service = create_live_service('Welcome', ToolsSchema(standard_tools=[]))
    assert service._settings.model == 'gemini-4-live'
    assert service._is_gemini_3
    assert not service._supports_non_blocking_tools


def test_farewell_tool_arms_playback_before_acknowledgement():
    from bot import registered_tools
    from types import SimpleNamespace

    events = []

    async def pending():
        events.append('armed')

    async def acknowledge(result):
        events.append(result['status'])

    tools, _ = registered_tools(on_end_call=pending)
    tool = next(t for t in tools.standard_tools if t.name == 'request_end_call')
    asyncio.run(tool.handler(SimpleNamespace(result_callback=acknowledge)))
    assert events == ['armed', 'pending']


def test_saved_default_opener_becomes_dynamic_but_custom_openers_survive():
    import agent_config as settings
    import json
    for old, new in [(settings.LEGACY_OPENER, ''), ('Welcome to the shop.', 'Welcome to the shop.')]:
        assert settings.saved_config(json.dumps({'opener': old}))['opener'] == new


def test_recovery_keeps_heard_fragment_once_without_losing_repeated_questions():
    from bot import recovery_turns
    heard = dict(role="assistant", text="Take care", message_id="voice:assistant:1",
                 interrupted=True, delivery_state="interrupted")
    buffered = {**heard, "text": "Take care now.", "message_id": "voice-assistant:2"}
    user = dict(role="user", text="Wait!", delivery_state="completed")
    assert recovery_turns([heard, buffered, user, user]) == [heard, user, user]
    assert recovery_turns([buffered, heard]) == [heard]
