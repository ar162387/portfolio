"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { FishAgentError, useAgentMessages, useConversation } from "@fishaudio/agent-react";
import type { SessionToken } from "@fishaudio/agent-react";
import { ArrowUpRight, Mic, MicOff, PhoneOff, Send } from "lucide-react";
import styles from "./voice-assistant.module.css";
import { useCallRingback } from "@/lib/use-call-ringback";

const statusLabels = {
  idle: "Your next step starts with a conversation.",
  connecting: "Connecting…",
  recovering: "Reconnecting…",
  ended: "Call ended.",
  listening: "Listening…",
  processing: "Thinking…",
  speaking: "Speaking…",
};

export function FishDemoCall({
  agentLabel = "Sales Representative",
  sessionEndpoint = "/api/demo/fish/session",
}: {
  agentLabel?: string;
  sessionEndpoint?: string;
}) {
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const pending = useRef<AbortController | null>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const { session, status, mode, micMuted, startSession, endSession, setMicMuted, startAudio, sendUserMessage } =
    useConversation();
  const messages = useAgentMessages(session);
  const { startRingback, stopRingback } = useCallRingback();

  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => {
    const log = transcript.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages]);

  const connected = status === "connected" || status === "reconnecting";
  const connecting = requesting || status === "connecting";
  const visual = connecting ? "connecting"
    : status === "reconnecting" ? "recovering"
    : status === "connected" ? (mode === "thinking" ? "processing" : mode)
    : status === "ended" ? "ended" : "idle";

  async function start() {
    if (pending.current || connecting || connected) return;
    startRingback();
    setError("");
    setDraft("");
    setRequesting(true);
    const controller = new AbortController();
    pending.current = controller;
    try {
      const response = await fetch(sessionEndpoint, {
        method: "POST",
        signal: controller.signal,
      });
      if (!response.ok) {
        const body = await response.json() as { error?: string };
        if (!controller.signal.aborted) setError(body.error || "Couldn’t start the call. Please try again.");
        return;
      }
      const sessionToken = await response.json() as SessionToken;
      if (!controller.signal.aborted) await startSession({ sessionToken });
    } catch (cause) {
      if (controller.signal.aborted) return;
      setError(cause instanceof FishAgentError && cause.code === "mic_permission_denied"
        ? "Allow microphone access in your browser, then try again."
        : "Couldn’t start the call. Check your connection and try again.");
    } finally {
      if (pending.current === controller) {
        stopRingback();
        pending.current = null;
        setRequesting(false);
      }
    }
  }

  async function end() {
    stopRingback();
    pending.current?.abort();
    pending.current = null;
    setRequesting(false);
    setError("");
    await endSession();
  }

  async function toggleMic() {
    try {
      await setMicMuted(!micMuted);
      setError("");
    } catch {
      setError("Couldn’t change the microphone. Check your browser’s microphone permissions.");
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status !== "connected" || !draft.trim()) return;
    sendUserMessage(draft.trim(), { audio: true });
    setDraft("");
  }

  return (
    <section className={`${styles.dialog} ${styles.inlineDialog} flex flex-col`} aria-labelledby="fish-call-title">
      <header className={styles.header}>
        <h2 id="fish-call-title">{agentLabel}</h2>
      </header>
      <div className={styles.callVisual} data-state={visual}>
        <div className={styles.waveform} aria-hidden="true">
          {Array.from({ length: 27 }, (_, i) => (
            <i key={i} style={{ animationDelay: `${i * -0.13}s`, height: `${12 + (1 - Math.abs(i - 13) / 13) * 34}px` }} />
          ))}
        </div>
        <p role="status">{statusLabels[visual]}</p>
      </div>
      {(connected || messages.length > 0) && (
        <div ref={transcript} className={styles.transcript} role="log" aria-label="Conversation transcript">
          {messages.map(({ key, role, text, final }) => (
            <div className={styles.message} data-role={role === "user" ? "user" : "assistant"} key={key}>
              <span>{role === "user" ? "YOU" : agentLabel.toUpperCase()}</span>
              <p className={final ? styles.spoken : styles.pending} dir="auto">{text}</p>
            </div>
          ))}
        </div>
      )}
      {status === "connected" && (
        <form className={styles.composer} onSubmit={submit}>
          <label className={styles.srOnly} htmlFor="fish-demo-message">Your message</label>
          <input id="fish-demo-message" placeholder="Type a message…" autoComplete="off" maxLength={2000}
            value={draft} onChange={(event) => setDraft(event.target.value)} />
          <button type="submit" aria-label="Send message" disabled={!draft.trim()}><Send size={18} /></button>
        </form>
      )}
      {error && <p className={styles.error} role="alert">{error}</p>}
      {connected && (
        <button className={styles.playback} onClick={() => {
          void startAudio().catch(() => setError("Couldn’t enable audio. Check your browser audio settings."));
        }}>Enable audio playback</button>
      )}
      <div className={styles.controls}>
        {connected ? (
          <>
            <button className={styles.mute} disabled={status === "reconnecting"} aria-pressed={micMuted} onClick={() => void toggleMic()}>
              {micMuted ? <MicOff size={18} /> : <Mic size={18} />}
              {micMuted ? "Unmute mic" : "Mute mic"}
            </button>
            <button className={styles.end} onClick={() => void end()}><PhoneOff size={18} /> End</button>
          </>
        ) : connecting ? (
          <button className={styles.start} onClick={() => void end()}>Cancel connection</button>
        ) : (
          <button className={styles.start} onClick={() => void start()}><Mic size={18} /> Start talking <ArrowUpRight size={18} aria-hidden="true" /></button>
        )}
      </div>
    </section>
  );
}
