# Production voice network tests

Test date: 4 October 2026, Asia/Karachi. Site: https://www.vibecoderzz.com.

## Method

Real Chromium ran the deployed website and connected to the production Pipecat/Gemini service. Microphone input was a generated silent WAV file; no physical microphone was captured. Remote audio was decoded and played by the browser. These tests measure transport, playback events and UI transitions; they are not human listening tests.

Packet impairment used Chrome DevTools Protocol `Network.emulateNetworkConditionsByRule` with an empty URL pattern, which applies to peer connections as well as HTTP. Statistics verified loss in both inbound RTP and remote reports of outbound RTP. The earlier legacy `emulateNetworkConditions` attempt showed no measured loss and was excluded. See the [official protocol definition](https://github.com/ChromeDevTools/devtools-protocol/blob/master/pdl/domains/Network.pdl).

Restricted-network cases used an isolated Chrome profile with `webrtc.ip_handling_policy=disable_non_proxied_udp`, a local CONNECT proxy that recorded allowed/rejected destination ports, and the application's existing relay-only test option (`?voiceRelay=1`). The first command-line-only policy attempt allowed UDP bypass and was excluded. The corrected profile's TCP success and subsequent 443-only failure establish that the tested route did not bypass the proxy. No host network settings, production firewall, EC2 interface, or security group was changed.

## Results

| Case | Observed result |
| --- | --- |
| Healthy opening and typed reply | Browser received audio, reached playback completion, returned to listening; one opening. |
| 15% packet loss, reordering, queue limit 20 and 250 ms added latency | Reply completed and returned to listening. Inbound RTP reported 228 lost packets; outbound reports showed 315 lost packets and a last interval fraction of 0.1484. Measured round-trip time reached about 615–690 ms. No repeated opening. Loss concealment increased, so this is continuity evidence rather than a claim of perfect sound quality. |
| 100% loss on the active peer's media path during a reply | At the first sample, media progress stopped and concealment increased. By the 30-second sample, application recovery had replaced the peer and returned to listening with an interrupted-reply notice. The replacement relay route was usable; a subsequent reply completed. Opening flags were `[true, false]`. This case tests failure of the active path, not a claim that every replacement path remained blocked. |
| UDP unavailable; TCP 443 and TURN TCP 3478 allowed | Corrected isolated profile connected through the proxy; selected relay transport was TCP. Opening and typed reply reached playback completion. Proxy logs confirmed TCP 3478 connections. |
| Complete offline interval during a reply | Browser offline state and media loss triggered recovery. After 12 seconds offline, restoring connectivity reconnected automatically and completed a subsequent reply. The unsent draft was preserved; the interrupted reply was marked. Opening flags were `[true, false]`. |
| End while offline, followed by restored connectivity | Conversation remained ended, both peers were closed, and no new connection or opening occurred. |
| Real 60-second inactivity farewell | Microphone sender was disabled, mode and send controls were disabled during farewell, then status became Conversation ended. Peer closed, audio stopped and only one opening was recorded. |
| Only TCP 443 allowed, UDP unavailable | HTTPS site/signaling worked; proxy rejected TCP 3478 and no media route connected. After two bounded startup attempts the UI showed an error with Reconnect in 96 seconds. All peers were closed and no opening was committed. Allowing 3478 again and selecting Reconnect produced one opening and returned to listening. |

## Confirmed remaining infrastructure gap

The production ICE configuration advertises TURN UDP/TCP on 3478, with no TURN/TLS on 443. Voice therefore cannot connect on the tested 443-only network. A reachable TURN/TLS relay on 443 is required to support that case. Managed TURN was not enabled and no relay infrastructure was changed as part of these tests. Startup handles this as a finite error, but the measured 96-second failure time is a usability limitation.

## Additional bug found and fixed

The first attempted loss run crossed the legitimate 60-second idle limit before its input was sent. It was excluded from network results. It exposed a real race: the composer still accepted input while the local farewell was playing, and the call could then close in the middle of the new reply.

The fix mutes the microphone during farewell, stops response recovery timers, disables input controls and rejects late SDK callbacks until End. A regression test passes. The production build, TypeScript and targeted lint pass. The fix was promoted as Vercel deployment `dpl_GUQgdBfzT6E8TWGWyzVH5sN3GGE8` (https://portfolio-o95rft3st-ar162387s-projects.vercel.app). The previous reliability deployment remains available for rollback.

Raw anonymous metrics and browser harness files are retained under `output/playwright/network-reliability/` (ignored by Git). They contain synthetic test text and transport counters, not raw microphone recordings or backend credentials.

## Cleanup and production health

All four isolated test browser sessions were closed and the local test proxy was stopped. Production reported HTTP health 200 with zero active/pending sessions, zero service restarts and zero pipeline error logs in the final inspected five-minute window. Voice, Caddy, coturn and the Nimbess API/receiver were active; backend release hashes matched the preceding verified release.
