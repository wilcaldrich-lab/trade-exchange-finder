"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Copy-to-clipboard button for the Bitcoin bar. Only this small button is a client
 * component; the address itself is server-rendered text. If the clipboard API is missing
 * or blocked, it selects the address on the page so the visitor can copy it by hand.
 */
export function BitcoinCopyButton({ address, targetId }: { address: string; targetId: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "selected">("idle");
  const timer = useRef<number | null>(null);

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  function selectAddress() {
    const target = document.getElementById(targetId);
    if (!target) return;
    const range = document.createRange();
    range.selectNodeContents(target);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  }

  async function copy() {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(address);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) selectAddress();
    setStatus(copied ? "copied" : "selected");
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 2500);
  }

  return (
    <>
      <button type="button" onClick={copy} className="btc-copy" aria-label="Copy Bitcoin address">
        {status === "copied" ? "Copied" : status === "selected" ? "Selected" : "Copy"}
      </button>
      <span className="sr-only" aria-live="polite">
        {status === "copied"
          ? "Bitcoin address copied"
          : status === "selected"
            ? "Bitcoin address selected. Press Ctrl+C or Cmd+C to copy."
            : ""}
      </span>
    </>
  );
}
