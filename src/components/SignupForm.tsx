"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { trackNewsletterSignup } from "@/lib/analytics";

export function SignupForm({
  source,
  buttonLabel = "Sign up",
}: {
  source: string;
  buttonLabel?: string;
}) {
  const [email, setEmail] = useState("");
  const [fax, setFax] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, source, company_fax: fax }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        warning?: string;
        mailed?: boolean;
        confirmed?: boolean;
      };
      if (!response.ok) {
        setError(data.error || "Could not save that email.");
        return;
      }
      if (data.confirmed) {
        setMessage("You're already on the list.");
        setEmail("");
        trackNewsletterSignup(source);
      } else if (data.mailed === false) {
        setError(data.warning || "Saved, but the confirmation email could not be sent.");
      } else {
        setMessage("Check your inbox to confirm");
        setEmail("");
        trackNewsletterSignup(source);
      }
    } catch {
      setError("Could not save that email.");
    } finally {
      setPending(false);
    }
  }

  const fieldId = `email-${source}`;
  const errorId = `email-error-${source}`;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-2">
      <label htmlFor={fieldId} className="kicker">
        Email
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="prompt min-w-0 flex-1">
          <span className="shrink-0 pl-3 font-mono text-pine" aria-hidden="true">
            &gt;
          </span>
          <input
            id={fieldId}
            type="email"
            name="email"
            required
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@yourbusiness.com"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className="h-12 min-w-0 flex-1 bg-transparent px-2 font-mono text-base"
          />
        </div>
        <button
          type="submit"
          disabled={pending}
          className="h-12 w-full whitespace-nowrap bg-pine px-4 text-sm text-paper disabled:opacity-60 sm:w-auto"
        >
          {pending ? "Saving…" : buttonLabel}
        </button>
      </div>
      <p className="text-xs text-muted">
        Unsubscribe anytime. See our <Link href="/privacy" className="underline">privacy policy</Link>.
      </p>
      <label className="sr-only" aria-hidden="true">
        Fax
        <input tabIndex={-1} autoComplete="off" value={fax} onChange={(event) => setFax(event.target.value)} />
      </label>
      {message ? (
        <p className="text-sm text-pine" role="status">
          {message}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-sm text-stamp" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
