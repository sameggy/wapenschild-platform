import type { Metadata } from 'next';
import { IdentityBlock, LegalDocument } from '@/components/legal/LegalDocument';
import { getLegalIdentity } from '@/lib/legal/identity';

export const metadata: Metadata = {
  title: 'Wettelijke vermeldingen',
  robots: { index: false, follow: false },
};

export default function ImprintPage() {
  const identity = getLegalIdentity();
  return (
    <LegalDocument
      title="Wettelijke vermeldingen"
      intro="Identiteit van de verkoper, zoals vereist voor een webwinkel die zich tot consumenten richt. Vervang elk veld tussen vierkante haken."
    >
      <section>
        <IdentityBlock identity={identity} />
        <p className="mt-4">
          Hosting: Vercel Inc. Betalingen: Stripe Payments Europe, Ltd. Deze vermeldingen
          vervangen geen inschrijving in de Kruispuntbank van Ondernemingen en geen
          btw-identificatie. Wie nog geen onderneming heeft, vult hier de gegevens in zodra
          die bestaan, of vermeldt uitdrukkelijk dat de activiteit nog niet is gestart.
        </p>
      </section>
    </LegalDocument>
  );
}
