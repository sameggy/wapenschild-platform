import type { Metadata } from 'next';
import { IdentityBlock, LegalDocument } from '@/components/legal/LegalDocument';
import { VAT_RATE_PERCENT } from '@/lib/commerce/pricing';
import { FREE_SHIPPING_THRESHOLD_CENTS, SHIPPING_RATE_CENTS, formatPriceEur } from '@/data/products';
import { getLegalIdentity } from '@/lib/legal/identity';

export const metadata: Metadata = {
  title: 'Algemene voorwaarden',
  robots: { index: false, follow: false },
};

export default function TermsPage() {
  const identity = getLegalIdentity();
  return (
    <LegalDocument
      title="Algemene voorwaarden"
      intro="Deze voorwaarden gelden voor bestellingen via deze website. Prijzen zijn in euro en inclusief btw. De uitvoering van fysieke stukken gebeurt met de hand."
    >
      <section>
        <h2 className="font-serif text-xl text-zinc-950">1. Verkoper</h2>
        <div className="mt-3">
          <IdentityBlock identity={identity} />
        </div>
      </section>
      <section>
        <h2 className="font-serif text-xl text-zinc-950">2. Aanbod en prijzen</h2>
        <p className="mt-3">
          Het aanbod omvat een digitaal wapendossier en fysieke, op het familiewapen van de
          klant gepersonaliseerde producten (onder meer polo, pet, briefpapier en ingelijste
          druk). De prijs die bij het afrekenen wordt getoond, is de prijs die wordt
          aangerekend. Alle prijzen zijn inclusief {VAT_RATE_PERCENT}% btw, tenzij een
          boekhouder een ander tarief bevestigt en de configuratie in de code wordt aangepast.
          Kennelijke vergissingen kunnen worden rechtgezet zolang de bestelling nog niet is
          uitgevoerd.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-xl text-zinc-950">3. Bestelling en betaling</h2>
        <p className="mt-3">
          Een bestelling is geplaatst wanneer de betaling via Stripe is geslaagd. Betaald kan
          worden met kaart, Bancontact en, indien aangeboden, iDEAL. De verkoper voert pas uit
          na een geslaagde betaling. Stripe verwerkt de betaling; de verkoper bewaart geen
          volledige kaartnummers.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-xl text-zinc-950">4. Levering</h2>
        <p className="mt-3">
          Digitale bestanden worden na betaling beschikbaar gemaakt via een downloadlink in de
          bevestigingsmail en op de bevestigingspagina. Fysieke stukken worden met de hand
          gemaakt en daarna verzonden. Richttermijnen staan bij het product en zijn geen
          fatale termijnen. Verzendkosten, tenzij de gratis drempel van{' '}
          {formatPriceEur(FREE_SHIPPING_THRESHOLD_CENTS, 'nl')} is bereikt: België{' '}
          {formatPriceEur(SHIPPING_RATE_CENTS.BE, 'nl')}, Nederland{' '}
          {formatPriceEur(SHIPPING_RATE_CENTS.NL, 'nl')}, overige EU{' '}
          {formatPriceEur(SHIPPING_RATE_CENTS.EU, 'nl')}.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-xl text-zinc-950">5. Personalisatie en herroeping</h2>
        <p className="mt-3">
          Producten worden gemaakt naar het door de klant ontworpen wapen. Daardoor geldt het
          wettelijke herroepingsrecht van 14 dagen in de regel niet. Zie de pagina
          Herroeping &amp; retour. Voor het digitale bestand vraagt de verkoper dat de klant
          de download start in de wetenschap dat het herroepingsrecht daarmee vervalt voor
          digitale inhoud die niet op een materiële drager wordt geleverd, voor zover de wet
          dat vereist.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-xl text-zinc-950">6. Gebruik van het ontwerp</h2>
        <p className="mt-3">
          De klant krijgt een persoonlijk, niet-exclusief recht om het geleverde familiewapen
          en dossier voor eigen familiaal gebruik te voeren, te drukken en te laten uitvoeren.
          Doorverkoop van de bestanden als stockontwerp, en gebruik dat de indruk wekt van een
          officiële adellijke titel of overheidsregistratie, is niet toegestaan. Een
          wapendossier is geen registratie bij de Vlaamse Heraldische Raad of het Centraal
          Bureau voor Genealogie.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-xl text-zinc-950">7. Conformiteit</h2>
        <p className="mt-3">
          De wettelijke garantie voor consumptiegoederen blijft gelden. Borduurwerk en druk
          zijn interpretaties van een vectorwapen op kleine schaal; kleine afwijkingen in
          steek of kleur ten opzichte van het scherm zijn eigen aan de techniek en vormen op
          zich geen gebrek. Meld een echt gebrek binnen een redelijke termijn via het
          e-mailadres van de verkoper.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-xl text-zinc-950">8. Aansprakelijkheid</h2>
        <p className="mt-3">
          De verkoper is niet aansprakelijk voor indirecte schade. Niets in deze voorwaarden
          beperkt aansprakelijkheid die dwingend recht niet toelaat te beperken.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-xl text-zinc-950">9. Recht</h2>
        <p className="mt-3">
          Belgisch recht is van toepassing. Dwingende consumentenbescherming van het land
          waar de consument woont blijft gelden. De rechtbanken van het arrondissement van de
          zetel van de verkoper zijn bevoegd, onverminderd het recht van de consument om een
          geschil voor de rechter van zijn woonplaats te brengen.
        </p>
      </section>
    </LegalDocument>
  );
}
