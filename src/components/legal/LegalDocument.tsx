import type { ReactNode } from 'react';
import { legalTemplatesPending, type LegalIdentity } from '@/lib/legal/identity';

export function LegalDocument({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  const pending = legalTemplatesPending();
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-16">
      {pending && (
        <p className="mb-8 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950">
          <strong>Sjabloon — nog aan te vullen.</strong> Dit is een uitgangspunt en geen
          juridisch advies. Vul de gegevens tussen vierkante haken aan (of zet de
          omgevingsvariabelen <code>LEGAL_*</code>) en laat de tekst nalezen door een
          jurist of boekhouder voor u live verkoopt. Zet daarna{' '}
          <code>NEXT_PUBLIC_LEGAL_TEMPLATES_COMPLETE=true</code> om dit kader te verbergen.
        </p>
      )}
      <p className="text-xs font-medium tracking-[0.14em] text-zinc-500 uppercase">
        Juridisch
      </p>
      <h1 className="mt-2 font-serif text-3xl tracking-[-0.03em] text-zinc-950 sm:text-4xl">
        {title}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-zinc-600">{intro}</p>
      <div className="mt-10 space-y-8 text-sm leading-relaxed text-zinc-700">{children}</div>
    </article>
  );
}

export function IdentityBlock({ identity }: { identity: LegalIdentity }) {
  return (
    <ul className="space-y-1 rounded-xl border border-zinc-200 bg-[#F5F6F8] px-4 py-3">
      <li><strong>Naam:</strong> {identity.companyName}</li>
      <li><strong>Rechtsvorm:</strong> {identity.legalForm}</li>
      <li><strong>Adres:</strong> {identity.address}</li>
      <li><strong>E-mail:</strong> {identity.email}</li>
      <li><strong>Telefoon:</strong> {identity.phone}</li>
      <li><strong>BTW:</strong> {identity.vatNumber}</li>
      <li><strong>Ondernemingsnummer:</strong> {identity.enterpriseNumber}</li>
    </ul>
  );
}
