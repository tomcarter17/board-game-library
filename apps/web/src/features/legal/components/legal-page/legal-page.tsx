import { Link } from "@tanstack/react-router";
import { type PropsWithChildren, type ReactNode, useId } from "react";

import LegalLinks from "../legal-links";

interface LegalPageProps {
  title: string;
  // Change it whenever the wording changes
  lastUpdated: string;
  introduction: ReactNode;
}

// The layout of the privacy policy and the terms. Public, so there's no sidebar
export default function LegalPage({
  title,
  lastUpdated,
  introduction,
  children,
}: PropsWithChildren<LegalPageProps>) {
  return (
    <div className="bg-subtle text-foreground flex min-h-dvh flex-col font-sans">
      <header className="bg-background border-border border-b">
        <div className="mx-auto w-full max-w-3xl px-4 py-4 md:px-6 lg:px-8">
          <Link className="font-semibold tracking-tight" to="/">
            Board Game Library
          </Link>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-8 leading-relaxed md:px-6 md:py-12 lg:px-8">
        <div className="flex flex-col gap-3">
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Last updated {lastUpdated}
          </p>
          <p>{introduction}</p>
        </div>
        {children}
      </main>
      <LegalLinks className="py-6" />
    </div>
  );
}

export function LegalSection({ title, children }: PropsWithChildren<{ title: string }>) {
  const headingId = useId();

  return (
    <section className="flex flex-col gap-3" aria-labelledby={headingId}>
      <h2 className="text-lg font-semibold" id={headingId}>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="marker:text-muted-foreground flex list-disc flex-col gap-2 pl-5">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}
