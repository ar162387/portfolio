"use client";

import { useCallback, useEffect, useRef } from "react";

export function useCallRingback() {
  const playback = useRef<{ context: AudioContext; source: AudioBufferSourceNode } | null>(null);

  const stop = useCallback(() => {
    const current = playback.current;
    if (!current) return;
    playback.current = null;
    current.source.disconnect();
    current.source.stop();
    void current.context.close().catch(() => {});
  }, []);

  useEffect(() => stop, [stop]);

  function start() {
    if (playback.current || !window.AudioContext) return;

    let context: AudioContext | undefined;
    try {
      // Start inside the click handler so the browser permits audio playback.
      context = new AudioContext();
      const rate = context.sampleRate;
      const buffer = context.createBuffer(1, rate * 6, rate);
      const samples = buffer.getChannelData(0);
      const toneLength = rate * 2;
      for (let i = 0; i < toneLength; i += 1) {
        const time = i / rate;
        const envelope = Math.min(1, time / 0.025, (2 - time) / 0.025);
        samples[i] = 0.025 * envelope * (
          Math.sin(2 * Math.PI * 440 * time) + Math.sin(2 * Math.PI * 480 * time)
        );
      }

      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(context.destination);
      source.start();
      playback.current = { context, source };
      void context.resume().catch(() => {
        if (playback.current?.context === context) stop();
      });
    } catch {
      void context?.close().catch(() => {});
    }
  }

  return { startRingback: start, stopRingback: stop };
}
