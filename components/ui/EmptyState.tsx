import { useId } from "react";
import Link from "next/link";

interface EmptyStateProps {
  title: string;
  description: string;
  actionHref: string;
  actionLabel: string;
}

export function EmptyState({ title, description, actionHref, actionLabel }: EmptyStateProps) {
  const titleId = useId();

  return (
    <section
      className="border border-dashed border-[--border] bg-[--surface] px-6 py-12 text-center"
      aria-labelledby={titleId}
    >
      <div className="mx-auto flex max-w-xl flex-col items-center gap-6">
        <svg
          aria-hidden="true"
          viewBox="0 0 320 200"
          className="h-48 w-full max-w-md text-[--accent]"
        >
          <title>Illustration of an empty project board waiting for the first project</title>
          <rect x="52" y="36" width="216" height="124" rx="18" fill="currentColor" opacity="0.08" />
          <rect x="72" y="56" width="176" height="84" rx="14" fill="none" stroke="currentColor" strokeWidth="4" />
          <path d="M104 84h112" stroke="currentColor" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
          <path d="M104 106h72" stroke="currentColor" strokeWidth="4" strokeLinecap="round" opacity="0.45" />
          <path d="M104 128h92" stroke="currentColor" strokeWidth="4" strokeLinecap="round" opacity="0.35" />
          <circle cx="230" cy="128" r="22" fill="currentColor" opacity="0.14" />
          <path d="M230 116v24M218 128h24" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <path d="M66 48l-18-12M254 48l18-12M88 170l-14 18M234 170l14 18" stroke="currentColor" strokeWidth="4" strokeLinecap="round" opacity="0.25" />
        </svg>

        <div className="space-y-2">
          <h2 id={titleId} className="font-display text-2xl font-semibold text-[--text]">
            {title}
          </h2>
          <p className="mx-auto max-w-lg text-sm text-[--text-muted]">{description}</p>
        </div>

        <Link
          href={actionHref}
          aria-label={actionLabel}
          className="inline-flex font-display font-medium transition-colors duration-100 disabled:opacity-40 disabled:cursor-not-allowed bg-[--accent] text-white border border-[--accent] hover:bg-[--accent-dark] hover:border-[--accent-dark] px-4 py-2 text-sm"
        >
          {actionLabel}
        </Link>
      </div>
    </section>
  );
}
