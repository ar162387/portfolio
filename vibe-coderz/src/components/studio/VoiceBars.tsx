"use client";
import { useEffect, useRef } from "react";
import styles from "./voice-assistant.module.css";

// Which part of the voice each bar follows. The strongest part sits in the middle.
const order = [5, 3, 0, 1, 2, 4];

/** The sound bars in the floating button. While the AI speaks they follow its real voice. */
export function VoiceBars({ state, stream }: { state: "rest" | "connecting" | "listening" | "speaking"; stream: MediaStream | null }) {
  const bars = useRef<HTMLSpanElement>(null);
  const speaking = state === "speaking";
  useEffect(() => {
    const el = bars.current;
    if (!el || !speaking || !stream || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let context: AudioContext;
    let source: MediaStreamAudioSourceNode;
    try {
      context = new AudioContext();
      source = context.createMediaStreamSource(stream);
    } catch {
      return; // The bars move by themselves instead.
    }
    const analyser = context.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.45;
    source.connect(analyser);
    void context.resume().catch(() => {});
    const levels = new Uint8Array(analyser.frequencyBinCount);
    // Six bands from 90 to 3500 Hz, where a voice lives.
    const edges = Array.from({ length: 7 }, (_, i) => Math.round((90 * (3500 / 90) ** (i / 6)) / (context.sampleRate / analyser.fftSize)));
    const items = [...el.children] as HTMLElement[];
    let frame = 0;
    let loudest = 0.3;
    const draw = () => {
      frame = requestAnimationFrame(draw);
      if (context.state !== "running") return;
      analyser.getByteFrequencyData(levels);
      el.dataset.live = "";
      const now = order.map((band) => {
        const from = edges[band];
        const to = Math.max(from + 1, edges[band + 1]);
        let sum = 0;
        for (let n = from; n < to; n++) sum += levels[n];
        return sum / (to - from) / 255;
      });
      // Measured against the loudest recent moment, so quiet and loud voices move alike.
      loudest = Math.max(0.3, loudest * 0.996, ...now);
      items.forEach((bar, i) => bar.style.setProperty("--h", (0.15 + 0.85 * Math.min(1, now[i] / loudest) ** 3.2).toFixed(3)));
    };
    draw();
    return () => {
      cancelAnimationFrame(frame);
      delete el.dataset.live;
      items.forEach((bar) => bar.style.removeProperty("--h"));
      source.disconnect();
      void context.close().catch(() => {});
    };
  }, [speaking, stream]);
  return <span className={styles.bars} data-state={state} ref={bars}>{order.map((band) => <i key={band} />)}</span>;
}
