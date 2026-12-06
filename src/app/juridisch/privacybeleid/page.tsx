import type { Metadata } from 'next';
import { IdentityBlock, LegalDocument } from '@/components/legal/LegalDocument';
import { getLegalIdentity } from '@/lib/legal/identity';

export const metadata: Metadata = {
  title: 'Privacybeleid',
  robots: { index: false, follow: false },
};

export default function PrivacyPage() {
  const identity = getLegalIdentity();
  return (
    <LegalDocument
      title="Privacybeleid"
      intro="Dit beleid beschrijft welke persoonsgegevens deze winkel verwerkt om een bestelling uit te voeren. Het is een sjabloon onder de AVG / GDPR en de Belgische wetgeving."
    >
      <section>
        <h2 className="font-serif text-xl text-zinc-950">Verwerkingsverantwoordelijke</h2>
        <div className="mt-3">
          <IdentityBlock identity={identity} />
        </div>
      </section>
      <section>
        <h2 className="font-serif text-xl text-zinc-950">Welke gegevens</h2>
        <p className="mt-3">
          Bij een bestelling: naam, e-mailadres, telefoonnummer, factuur- en verzendadres, de
          gekozen producten (maat, kleur, afwerking) en het volledige ontwerp van het
          familiewapen (specificatie en SVG). Stripe verwerkt de betaalgegevens. De winkel
          bewaart geen kaartnummers.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-xl text-zinc-950">Doeleinden en grondslag</h2>
        <p className="mt-3">
          De gegevens zijn nodig om de overeenkomst uit te voeren: betaling, levering van het
          digitale bestand, handmatige productie en verzending, en de bijbehorende e-mails.
          Wettelijke bewaarplichten (boekhouding) vormen een afzonderlijke grondslag.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-xl text-zinc-950">Verwerkers</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>Stripe — betalingen (kaart, Bancontact, iDEAL).</li>
          <li>Resend — transactiemails, als die dienst is ingeschakeld.</li>
          <li>Vercel — hosting van de website.</li>
          <li>Upstash — opslag van bestellingen, als die database is gekoppeld.</li>
        </ul>
        <p className="mt-3">
          Gegevens worden niet verkocht. Een productiepartner zoals Printful wordt niet
          automatisch aangestuurd; de verkoper voert de eerste bestellingen zelf uit.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-xl text-zinc-950">Bewaartermijn</h2>
        <p className="mt-3">
          Bestelgegevens worden bewaard zolang dat nodig is voor uitvoering, garantie en de
          wettelijke boekhoudtermijn (in België doorgaans 7 jaar voor facturen). Daarna
          worden ze gewist of geanonimiseerd. [PAS DE TERMIJN AAN NA ADVIES.]
        </p>
      </section>
      <section>
        <h2 className="font-serif text-xl text-zinc-950">Rechten</h2>
        <p className="mt-3">
          U kunt inzage, verbetering, wissing, beperking en overdraagbaarheid vragen, en
          bezwaar maken waar dat recht dat toelaat. Stuur daarvoor een e-mail naar de
          verkoper. U kunt ook een klacht indienen bij de Gegevensbeschermingsautoriteit
          (www.gegevensbeschermingsautoriteit.be).
        </p>
      </section>
    </LegalDocument>
  );
}
