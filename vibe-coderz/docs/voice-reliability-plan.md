# Voice reliability audit and implementation plan

Research date: 4 October 2026, Asia/Karachi. Production baseline: `993da2e`.

## Scope and current status

The normal conversation works. The objective is reliable startup and continued use through temporary network loss, provider failures, interrupted responses, and cancellation. Every pending operation must eventually succeed, enter an explicit recovery state, or end with an actionable error. A completely unavailable network cannot carry live audio; the app must retain the conversation and explain that state.

The research phase is complete. Following the user’s approval, the local fixes were revised against this plan and verified with automated regression tests and a production build. The release was subsequently deployed to EC2 and promoted on Vercel after the user approved proceeding; see the release record below. The findings below describe the production baseline; the implementation record at the end describes the local changes.

## Evidence collected

- The production health check, session creation, and offer exchange succeeded. A separate live check opened the data channel, received `bot-ready`, and reached the bot speaking event. These checks establish a working path, not reliability under impaired networks or audible playback on the user's browser.
- EC2 voice service and coturn were active, with zero service restarts in the inspected period. Voice memory peaked around 221 MiB against a 768 MiB limit; no OOM events were found in the inspected three-hour window. Memory exhaustion is not supported as the cause of this incident.
- Session records include a greeting claimed with zero saved messages. This is consistent with the opening being consumed during a failed startup. It does not independently prove whether any audio played.
- The server journal contains an `InvalidStateError` at aiortc's ICE transport startup, consistent with a peer being closed during negotiation. The original browser 503 still lacks a correlated backend/proxy cause; it must not be attributed definitively to that exception.
- Installed client versions are `client-js` 1.13.1 and SmallWebRTC 1.10.7. Python requirements pin Pipecat 1.10.0, google-genai 2.23.0, aiortc 1.15.0 and aioice 0.10.2. The installed SmallWebRTC bundle matches its published npm artifact.

## First-party guidance and what it changes

1. Pipecat distinguishes transport connectivity, bot readiness, model inference, and bot speech events. Inference ending does not establish that audio playback completed. State transitions must follow the relevant lifecycle. [Client callbacks](https://docs.pipecat.ai/api-reference/client/js/callbacks).
2. SmallWebRTC already retries transient network/server failures, handles ICE changes, and fails refused offers without blind retries. The application should coordinate recovery with this behavior. [SmallWebRTC docs](https://docs.pipecat.ai/api-reference/client/js/transports/small-webrtc).
3. Gemini Live already supports provider reconnection using resumption handles and reseeding context when a handle is unavailable. Provider recovery should be attempted within the existing service before replacing the whole conversation pipeline. [Pipecat Gemini Live reference](https://docs.pipecat.ai/api-reference/server/services/s2s/gemini-live).
4. Pipecat classifies permanent and transient errors and exposes processor usability. A worker defaults to continuing when a processor becomes unusable; applications must choose an appropriate worker policy or explicit recovery. Our single-provider voice pipeline cannot remain useful with an unusable model. [Error handling](https://docs.pipecat.ai/pipecat/fundamentals/error-handling).
5. Google's Live API has connection/session limits and provides resumption updates and advance disconnect notices. Exercise these paths in long-call tests. [Google session management](https://ai.google.dev/gemini-api/docs/live-api/session-management).
6. The maintainers recommend SmallWebRTC for lightweight development/demo use and describe distributed media infrastructure as useful for production scale. Keep the current architecture for the first repair phase; evaluate managed TURN or a managed transport based on actual restrictive-network results. [Transport maintainers' guidance](https://github.com/pipecat-ai/pipecat-client-web-transports/blob/main/README.md).
7. Release 1.10.7 already includes error/status preservation, offer refusal handling, stale-peer event guards, and a Safari keepalive fix. They are relevant regression scenarios, not evidence that this app lacks those fixes. Published 1.10.8 has identical `_connect`, negotiation, retry, and stop method bodies after normalizing build symbols; an upgrade alone is not a supported repair for these failures. [1.10.7 release](https://github.com/pipecat-ai/pipecat-client-web-transports/releases/tag/small-webrtc-transport-v1.10.7), [1.10.8 release](https://github.com/pipecat-ai/pipecat-client-web-transports/releases/tag/small-webrtc-transport-v1.10.8).

Historical upstream reports used as regression references: [offer refusal/retry storms #173](https://github.com/pipecat-ai/pipecat-client-web-transports/issues/173), [stale-peer retry counter #169](https://github.com/pipecat-ai/pipecat-client-web-transports/issues/169), [Safari keepalive #63](https://github.com/pipecat-ai/pipecat-client-web-transports/issues/63), and [failed-connect error #69](https://github.com/pipecat-ai/pipecat-client-web-transports/issues/69). Older reports do not prove a defect in the installed version.

## Findings in the application

| ID | Finding and evidence | Repair direction |
| --- | --- | --- |
| F1 | Startup callbacks capture React's `status`; a timeout callback can call `start()` through a closure where status is still `connecting`, blocking recovery after the old client is released. | Put connection ownership and in-flight state in one coordinator, guarded by an attempt generation rather than render state. |
| F2 | The ten-second startup timer labels a first connection as restoring a conversation. | Separate slow initial connection from actual recovery and render their truthful states. |
| F3 | `serve_session()` claims the greeting before client readiness; the browser suppresses it on a retry merely because a conversation ID exists. | Track greeting eligibility separately from session creation; claim at the appropriate ready point, and record observed delivery without replaying a completed opening. |
| F4 | Typed input falls back to `listening` after a stalled reply without repairing the worker. Spoken replies have no equivalent end-to-end progress deadline. | Bound first-response, transcription, and mid-response waits. A stall must invoke recovery or expose Reconnect, rather than report listening on a dead session. |
| F5 | `onError` restarts the whole call without examining recoverability. Custom provider failure limits plus worker default continuation can leave an unusable provider pipeline alive. | Classify errors, observe usability, and coordinate provider recovery separately from transport replacement. End unusable pipelines explicitly. |
| F6 | The application timeout is 20 seconds while the offer proxy allows 30 seconds, before accounting for SDK retries and ICE gathering. | Align deadlines across startup phases and abort superseded work. Correlate timeout/cancel events with backend negotiation cleanup. |
| F7 | Transport retries, application recovery, and provider reconnects can overlap; the application budget is consumed once for an entire call and is not reset after a proven healthy turn. | Use bounded recovery episodes with a single owner. Reset only after successful progress, not just a new socket or bot-ready event. |
| F8 | Recovery teardown and backend worker flushes are not comprehensively bounded. Pending HTTP operations can finish after End or a replacement attempt. | Add cancellation, generation checks after awaits, and bounded cleanup. Release stale workers and media resources safely. |
| F9 | Production's browser ICE list offers TURN UDP/TCP on 3478. Managed TURN is disabled; there is no advertised TURN/TLS route on 443. | Verify relay-only operation and restrictive networks. Add a validated TLS relay route if tests show a need; a second identical connection is not a distinct backup path. |
| F10 | Model text is persisted as completed before playback is proven complete; reconstructed model context includes only completed messages. Interrupted replies and pending user turns need explicit reconciliation. | Distinguish generated, played, completed and interrupted states. Preserve useful context, mark partial output, and avoid blindly replaying accepted inputs or booking tools. |
| F11 | Most upstream errors become a generic 503 and the catch path omits the failure category. Health checks verify configuration, not model readiness. | Add safe stage/cause diagnostics and a session readiness/progress signal. Preserve retryable, busy, invalid-session and permanent-failure distinctions. |
| F12 | Recovery UI and input controls derive from loosely related status/client flags; a failed call may look active or show an unusable start path. | Define valid transitions and control availability, including Cancel, End and Reconnect. Preserve the draft and transcript through recovery. |

These are code-level findings. Further fault injection is required to determine which combination caused the screenshot's partial reply and the earlier 503.

## Additional edge cases to reproduce

- Internet loss before session creation, during offer exchange, during a reply, and after input was accepted; restore connectivity after short and long outages.
- High latency, jitter, packet loss, data-channel stalls, UDP blocked, TURN-only paths, TURN credential failure and TLS-only networks.
- Audio continues while text events stop; text continues while media stops; model finishes while audio is still buffered; browser autoplay blocks output.
- User interrupts the bot, types while it speaks, holds push-to-talk across focus loss, changes input mode, or repeats an identical message intentionally.
- A typed request is accepted but its HTTP acknowledgement is lost; retries must not duplicate the turn or create an appointment twice.
- Gemini reconnects before obtaining a resumption handle; transport recovery with empty history; a recovered first typed message; model rejection, quota and temporary provider errors.
- Repeated Start, Start then Cancel, close then immediately reopen, End while microphone permission is pending, delayed callbacks from an old peer, and tab unmount.
- Tab backgrounding, laptop sleep/wake, network interface changes, microphone removal, denied microphone access, and remote audio track ending.
- A long tool call, a booking confirmation interrupted by network loss, call expiry during recovery, worker crash, and capacity exhaustion.

## Implementation order

1. **Reproduce and instrument.** Add safe attempt/turn/stage identifiers, timing and categorized errors. Capture the startup race and silent-stall behavior in tests before relying on the tentative patch. Keep transcripts, SDP, IP addresses and secrets out of diagnostic logs. Use Pipecat's ErrorObserver and startup/turn observers selectively. [ErrorObserver](https://docs.pipecat.ai/api-reference/server/utilities/observers/error-observer), [startup timing](https://docs.pipecat.ai/api-reference/server/utilities/observers/startup-timing-observer), [turn tracking](https://docs.pipecat.ai/api-reference/server/utilities/observers/turn-tracking-observer).
2. **Repair lifecycle ownership.** Implement explicit connecting, ready, awaiting reply, playing, recovering, offline, failed and ended states; stale callbacks must never change the current attempt. Bound and cancel every startup and cleanup path. Cover greeting eligibility and manual reconnect here.
3. **Repair response recovery.** Add stage-specific progress deadlines, separate provider and network failures, use native Gemini resumption first, and end unusable workers. Preserve interrupted output and drafts. Reconcile input acknowledgements before any resend; never automatically replay side-effecting tools.
4. **Improve network behavior.** Let transient disconnects recover, wait for connectivity before spending retry attempts, bound total recovery time, and test real relay paths. Validate TURN/TCP and TURN/TLS where available. Keep an architecture migration separate until evidence warrants it.
5. **Validate and release.** Run the matrix below against a production build and isolated backend, then perform a controlled staging network test and reviewable deployment with rollback. Check ordinary conversations after each change so the ideal case stays intact.

## Acceptance tests

| Scenario | Required outcome |
| --- | --- |
| Healthy open mic, push-to-talk and typed turn | Existing voice/persona and normal turn behavior remain intact. |
| Slow startup or rejected offer | Explicit status, finite wait, useful error; no phantom restoring message or retry storm. |
| Failed first handshake then successful reconnect | Opening delivered once when eligible; no restart toggle needed. |
| Disconnect or silent stall halfway through reply | Partial reply is marked; recovery begins or Reconnect appears within the configured deadline. |
| Temporary provider failure with healthy WebRTC | Native provider recovery retains session context before replacing the pipeline. |
| Permanent provider failure | No repeated invalid requests and no live-looking dead worker. |
| Offline then online | Transcript/draft retained; no retry budget exhausted while offline; controlled recovery when connectivity returns. |
| Lost input acknowledgement | Stable turn ID and deduplication; accepted input and bookings are not automatically repeated. |
| Cancel/End with delayed operations | No late session adoption, stale UI changes, open microphone, orphan worker or occupied capacity slot. |
| Duplicate/stale SDK events | No duplicate recovery or greeting; old peers cannot reset the current retry episode. |
| Missing final text or speech event | No permanent processing/speaking state; playback and generation are handled separately. |
| UDP blocked or TLS-only network | A supported relay connects, or the UI gives a bounded connectivity error. |
| Long tools, sleep/wake and session expiry | Finite waits, correct expiry, no duplicate tool execution, actionable recovery/end state. |

Success means no indefinite loading/processing/speaking state in these tests, no duplicate greeting/accepted input/booking, preserved visible conversation context, and safe release of media and server resources. Automated HTTP throttling alone does not simulate WebRTC packet loss; media impairment needs separate network tests.


## Implementation and verification record

- Greeting eligibility is inspected during startup and claimed with a conditional database update only in `on_client_ready`. Duplicate ready events and concurrent claims cannot seed a second opening. The flag stays committed through retries, including interruption during the opening. This is an at-most-once start guarantee, not a promise that a disconnected client heard the whole greeting; automatic replay after a committed opening is deliberately prohibited.
- Connection ownership uses an attempt generation and an in-flight guard. End invalidates pending work, aborts fetches, releases media, and prevents late session adoption or reconnect after cancellation. Initial failures are classified by the connect path; its disconnected callback cannot start an overlapping retry for a refused offer.
- Startup has a 45-second client deadline and a 32-second signaling request deadline. Offline recovery waits up to 45 seconds for connectivity before spending an application retry. A recovery episode allows one relay-only replacement, resets after a completed reply, and otherwise exposes Reconnect and End.
- Transcription silence is bounded at 20 seconds; reply silence at 30 seconds; an entire waiting reply at 120 seconds. Model text, TTS text and audible remote levels count as progress. Generation completion and playback completion are tracked independently.
- Unusable sole-provider pipelines are cancelled under Pipecat’s explicit policy. A server event communicates the error category to the browser. Native Gemini session resumption and history reseeding stay in the pinned provider implementation; application recovery does not automatically replay prior inputs or tools.
- Interrupted replies are labelled and preserved in visible and reconstructed history. Typed messages retain a stable ID through uncertain acknowledgements; backend deduplication consults persistent history even after the live worker and in-memory IDs are gone. Duplicate acknowledgements are reconciled without waiting indefinitely for a second reply.
- Backend input delivery and client cleanup are bounded; safe diagnostics contain categories rather than secrets, transcripts, SDP or IP addresses.

Validation: 40 Python tests and 16 JavaScript tests pass. The JavaScript tests include a mocked SDK/component lifecycle harness rather than a real browser or impaired media network. TypeScript, lint for changed application files, whitespace validation and the production build pass. Python reports two dependency deprecation warnings; the build reports stale baseline-browser-mapping data.

Real synthetic-audio WebRTC checks subsequently passed against both an isolated service and the production HTTPS signaling endpoint. Follow-up real Chromium packet-loss, offline, TCP relay and restrictive TLS-only network results are recorded in [voice-network-test-results.md](voice-network-test-results.md). Physical-device listening and sleep/wake tests remain unverified. Production currently advertises TURN on UDP/TCP 3478; these code changes do not add TURN/TLS on 443. No unverified managed TURN configuration or infrastructure change was enabled.


## Production release record

Released 4 October 2026 following user approval. Vercel deployment `dpl_9bfbsbeww3T5HYJNvJAA3fis8Hzr` was built with production settings, then explicitly promoted after backend validation. Live site: https://www.vibecoderzz.com. Deployment URL: https://portfolio-5wcz03spq-ar162387s-projects.vercel.app.

EC2 `i-0a412d5c29d606b71`, `ap-southeast-1`: updated only `bot.py`, `server.py` and `dashboard_store.py` in the existing voice service. The service restart waited for zero active/pending calls. No infrastructure, model, secret or TURN configuration changed. The isolated check service was stopped before the release.

Both the isolated temporary-database check and production HTTPS check used aiortc with synthetic silent microphone audio, without recording a physical microphone. They verified an unready disconnect followed by a single opening, received remote audio frames and opening text, a subsequent forced `greet=true` retry suppressing that opening, and a recovered typed turn with duplicate-input rejection. The tests did not listen to sound or emulate arbitrary packet loss. Synthetic production checks created one test conversation and ended it normally.

Post-release checks: HTTP health 200, zero active/pending sessions, zero automatic restarts and no pipeline error logs in the inspected window. Nimbess API/receiver, Caddy and coturn remained active. Deployed backend SHA-256 hashes matched the local tested files.

Rollback: previous frontend deployment is `portfolio-j5zw8po9y-ar162387s-projects.vercel.app` (`dpl_G6UNHzR68nka2MGxDYP8Up9VW3kp`). Promote it with Vercel to restore the prior website. Backend copies are retained at `/opt/vibecoderzz/voice-releases/rollback-20261004/`; restore the three Python files with owner/group `vibecoderzz`, mode `0644`, and restart `vibecoderzz-voice`. This deployment did not change the database schema. The server Git revision remains `993da2e` with these three release files changed; the deploy is a verified working-tree snapshot, not a pushed Git commit.


## Real browser network follow-up

On 4 October 2026, production Chromium tests verified measured 15% RTP loss with latency/reordering, active media-path failure recovery, offline draft retention and cancellation, and TURN TCP connectivity with UDP disabled. The 443-only test confirmed the missing TURN/TLS infrastructure route: voice could not connect, and the UI reached a bounded error after 96 seconds. No opening was consumed during those failed attempts. See [the detailed test report](voice-network-test-results.md) for methods, exclusions and limitations.

Testing also exposed an input race during the 60-second inactivity farewell. The deployed frontend now disables input, mutes the microphone and ignores late callbacks during that close. The added regression raises JavaScript coverage to 17 passing tests (40 Python tests passed in the preceding release). TypeScript, targeted lint, whitespace and production build checks pass. Frontend deployment `dpl_GUQgdBfzT6E8TWGWyzVH5sN3GGE8` was promoted; backend files and relay infrastructure were unchanged by this follow-up.
