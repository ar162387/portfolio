import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Privacy Policy: Analytics, Voice & Enquiries", "How we use analytics cookies, the optional AI voice assistant and contact enquiries. Google Analytics loads only if you accept it.", "/privacy");

export default function Privacy() {
  return (
      <article className="sheet paper">
        <h1 className="title">Privacy</h1>
        <section>
          <h2>Analytics cookies</h2>
          <p>We only load Google Analytics after you choose “Yes” in the cookie banner. It helps us understand site visits, pages viewed, scrolling, and which contact actions people use.</p>
          <p>Choosing “No” means Google Analytics is not loaded. You can revisit your choice at any time using the Cookie settings link in the footer.</p>
        </section>
        <section>
          <h2>Contact enquiries</h2>
          <p>When you press Send, we save what you need, your message, your name and your email or phone number in our private business database. We may also receive a copy by email through Resend. We use it to reply to you and not for marketing. To stop misuse, our server counts how many messages come from one connection, using a scrambled code instead of your internet address. That code is never stored with your message.</p>
          <p>The WhatsApp and email buttons open a draft in your own app instead. Nothing reaches us until you send it there.</p>
        </section>
        <section>
          <h2>Optional AI voice assistant</h2>
          <p>When you start a conversation, typed messages and any microphone audio you enable pass through our Pipecat service to Google Gemini, which generates spoken replies and transcripts. We save the text transcript, lead qualification, conversation progress, and confirmed contact or booking details in our private business database so the studio can review and follow up on enquiries. We do not save raw microphone audio or send transcripts to analytics.</p>
          <p>Google processes the conversation under its Gemini API terms. Its free tier may use submitted content and responses to improve its products. Avoid sharing sensitive information. You can mute your microphone or end the conversation at any time. If you ask the assistant to book a consultation, the name, email address, optional phone number, timezone, and appointment details you explicitly confirm are sent to Cal.com to check availability and create the booking. Cal.com then retains the booking under its service terms. Email remains available if you prefer to speak with a person.</p>
        </section>
        <section>
          <h2>Trade receptionists</h2>
          <p>The garage door, salon, and heating and plumbing receptionists on this site are there for you to try. They work the same way as the assistant above. We save the text of the call and the appointment request so we can review them. They do not book real appointments. Please do not give a real customer’s details.</p>
          <p>If you choose to email yourself the appointment after the call, we send it through Resend to the address you enter and confirm as your own. We store that address and the delivery attempt to prevent repeat sends. This creates no calendar event or invitation and does not subscribe you to marketing.</p>
        </section>
        <section>
          <h2>Your choices</h2>
          <p>You can control or delete cookies through your browser settings. For questions about this policy or your information, email {" "}<a href="mailto:Vibe.coderz83@gmail.com">Vibe.coderz83@gmail.com</a>.</p>
        </section>
        <p className="privacy-updated">Last updated: 16 December 2026.</p>
      </article>
  );
}
