"use client";

import { useId, useRef, useState } from "react";

/** A read-only snippet box with a copy button. Falls back to selecting the text if the clipboard API is blocked. */
export function CopySnippet({ code, label = "Embed code" }: { code: string; label?: string }) {
  const id = useId();
  const ref = useRef<HTMLTextAreaElement>(null);
  const [status, setStatus] = useState<"" | "copied" | "selected">("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("copied");
    } catch {
      ref.current?.focus();
      ref.current?.select();
      setStatus("selected");
    }
    window.setTimeout(() => setStatus(""), 2500);
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="term-label">{label}</label>
        <button type="button" onClick={copy} className="btn-ghost inline-flex h-9 items-center px-3 text-xs">
          {status === "copied" ? "Copied" : "Copy code"}
        </button>
      </div>
      <textarea
        id={id}
        ref={ref}
        readOnly
        value={code}
        rows={6}
        wrap="soft"
        spellCheck={false}
        onFocus={(event) => event.currentTarget.select()}
        className="mt-1 w-full resize-none border border-line bg-paper p-2 font-mono text-xs leading-relaxed break-all text-ink"
      />
      <p className="sr-only" aria-live="polite">
        {status === "copied" ? "Embed code copied" : status === "selected" ? "Embed code selected. Press Ctrl+C or Cmd+C to copy." : ""}
      </p>
    </div>
  );
}
