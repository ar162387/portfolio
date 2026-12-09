# Puck voice trial — 15 October 2026

Changed the production voice from Aoede to Puck at the user's request. Google lists
Puck as a prebuilt voice; interpreted “Buck” as Puck and stated that interpretation
before applying the change. Model remains `gemini-3.8-live`.

Updated only `/nimbess/prod/vibecoderzz/GEMINI_VOICE` in AWS Parameter Store
(SecureString version 2) and the `GEMINI_VOICE` line in
`/etc/vibecoderzz/voice-agent.env` on EC2 `i-0a412d5c29d606b71`, ap-southeast-1.
Restarted `vibecoderzz-voice` with zero active/pending calls. No source or frontend
deployment was required.

Verification:
- Direct Google Live API session using Puck and the production model returned
  132,000 audio bytes for a short greeting.
- The restarted systemd process environment contains `GEMINI_VOICE=Puck`.
- Authenticated health returned available with zero active/pending calls.
- The service is active. No subjective human listening comparison was performed.

Rollback: set the Parameter Store value back to Aoede, restore the voice line in
the service env, and restart when idle. Root-only env backup retained at
`/etc/vibecoderzz/voice-agent.env.before-puck-20261015T094022Z`.

Google documentation: https://ai.google.dev/api/voices and
https://ai.google.dev/gemini-api/docs/live-api/capabilities .
