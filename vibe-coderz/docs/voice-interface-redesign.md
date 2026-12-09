# Voice interface redesign — 5 October 2026

The sales conversation widget now uses a compact panel headed “Sales Representative”, with a waveform that animates differently while connecting, listening, processing, or speaking. The floating invitation stays at the bottom right, with a gentle animated visual and copy inviting visitors to speak with a sales representative or book an appointment.

Removed the large introductory heading, introductory AI copy, data-sharing paragraph, and email alternative from the widget. The privacy page remains available through the website footer. The message input and send button render only during a connected session, and disappear during recovery or after the call ends. Microphone selection is tucked into an expandable settings row. The panel itself has no scrolling; long conversations scroll inside the transcript.

The analytics consent form appears at the bottom left until a choice is saved. Analytics stays opt-in, previously saved consent is preserved, and Cookie settings in the footer reopens the preference panel on request. The assistant launcher and panel sit on the right, as clarified by the user.

## Validation

- 18 frontend regression tests pass, including connection/recovery behavior and message-input visibility before connection, during a delayed handshake, after connection, and after End.
- TypeScript, ESLint for the changed components, whitespace checks, and Next.js production build pass.
- Playwright checks local desktop, mobile, and landscape layouts at 1440×900, 390×844, 320×480, and 844×390. A temporary 40-message DOM layout fixture verified that transcript content scrolls and the panel does not overflow or leave the viewport. The fixture was removed after each check; it was not a live conversation.
- Connection visuals were exercised with a deliberately delayed session request. No microphone recording or real model call was used for this visual check.
- Light and dark themes were visually inspected. Reduced-motion preference disables waveform animation.
- Cookie settings retain the original automatic prompt for visitors without a saved choice and can be reopened from the footer. Choosing Reject analytics closes the form.

Screenshots: `../output/playwright/voice-redesign/mobile-dark.png` and `../output/playwright/voice-redesign/mobile-connecting.png`.

## Release

Visual preview: https://portfolio-b80a75g4g-ar162387s-projects.vercel.app (`dpl_583iPUoyoQyg9ZKxxFQCcj5hsKQd`). The non-secret voice URL is supplied to this preview so the launcher renders; production voice credentials are not copied into the preview. Preview calls are unavailable. Published after the user explicitly requested “push it live”. A fresh production build using production environment settings is READY as `dpl_FsRMJ9aDGDqWpj4nnxMLXk5Z66et` at https://portfolio-aoobg1pck-ar162387s-projects.vercel.app; Vercel confirmed the alias https://www.vibecoderzz.com. The preview was not promoted with its restricted environment.

The preceding live frontend deployment is `dpl_9DuCaFuvawXGqmCAysH3yuoeU6Se`, available at https://portfolio-25ozyokw6-ar162387s-projects.vercel.app for rollback. This redesign has no backend or Cal.com configuration changes.

Position clarification verified in Playwright: at 1440×900 the cookie form is 24px from the left and the assistant invitation is 24px from the right; at 390×844 both use 16px edge spacing and are stacked without overlap. The open assistant panel is aligned right as well.
