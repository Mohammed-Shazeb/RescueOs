import Link from "next/link";
import type { ReactNode } from "react";

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="RescueOS home">
      <svg viewBox="0 0 64 64" className="brand-mark" aria-hidden="true" fill="none">
        <rect width="64" height="64" rx="13" fill="currentColor" />
        <path d="M19 45V27a7 7 0 0 1 7-7h17m-7-7 7 7-7 7M23 45h17a7 7 0 0 0 7-7v-7" stroke="var(--mark-line)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="19" cy="45" r="4" fill="var(--mark-line)" />
      </svg>
      <span>Rescue<span className="brand-os">OS</span></span>
    </Link>
  );
}

export function Status({ tone = "neutral", children }: { tone?: "urgent" | "good" | "neutral"; children: ReactNode }) {
  return <span className="status" data-tone={tone}><span aria-hidden="true" />{children}</span>;
}
