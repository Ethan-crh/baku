import type { ReactNode } from "react";
import PageHeader from "@/components/PageHeader";
import { CONTACT_EMAIL, LEGAL_UPDATED_AT } from "@/lib/site";

/** Mise en page commune aux pages légales : un titre, puis des sections. */
export default function LegalPage({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-20">
      <PageHeader eyebrow={eyebrow} title={title}>
        {intro}
      </PageHeader>
      <div className="space-y-10 text-[15px] leading-relaxed text-ink-soft sm:text-[16px]">
        {children}
      </div>
      <p className="mt-14 text-[13px] text-muted">
        Dernière mise à jour : {LEGAL_UPDATED_AT}.
      </p>
    </main>
  );
}

export function LegalSection({
  id,
  title,
  children,
}: {
  /** Ancre, pour un lien direct vers la section. */
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="section-title mb-3 text-[21px] text-ink sm:text-[24px]">
        {title}
      </h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export function ContactEmail() {
  if (!CONTACT_EMAIL) {
    return <span className="text-muted">(adresse de contact à renseigner)</span>;
  }
  return (
    <a href={`mailto:${CONTACT_EMAIL}`} className="link">
      {CONTACT_EMAIL}
    </a>
  );
}

export function ExternalLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="link">
      {children}
    </a>
  );
}
