"use client";
import { AudioLines } from "lucide-react";

// Opens the floating call, wherever the visitor is.
export function AskAi({ before }: { before?: () => void }) {
  return (
    <button type="button" className="press" onClick={() => { before?.(); window.dispatchEvent(new Event("studio:open-assistant")); }}>
      <AudioLines aria-hidden />Ask our AI
    </button>
  );
}
