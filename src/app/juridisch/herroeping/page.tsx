import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalDocument } from '@/components/legal/LegalDocument';
import { getLegalIdentity } from '@/lib/legal/identity';

export const metadata: Metadata = {
  title: 'Herroeping en retour',
  robots: { index: false, follow: false },
};

export default function WithdrawalPage() {
  const identity = getLegalIdentity();
  return (
    <LegalDocument
      title="Herroeping en retour"
      intro="Gepersonaliseerde goederen en gestarte digitale levering vallen buiten het herroepingsrecht van 14 dagen. Laat de artikelverwijzingen controleren voor u deze tekst publiceert."
    >
      <section>
        <h2 className="font-serif text-xl text-zinc-950">Waarom geen 14 dagen</h2>
        <p className="mt-3">
          Consumenten hebben normaal 14 dagen bedenktijd bij een online aankoop. Die termijn
          geldt niet voor goederen die volgens specificaties van de consument zijn vervaardigd
          of duidelijk voor een persoon zijn bestemd. Dat volgt uit artikel 16, c) van
          Richtlijn 2011/83/EU, omgezet in artikel VI.53 van het Wetboek van economisch recht.
          Een polo, pet, poster of briefpapier met úw familiewapen wordt pas na de bestelling
          gemaakt en kan niet als standaardvoorraad worden herverkocht.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-xl text-zinc-950">Digitaal wapendossier</h2>
        <p className="mt-3">
          Voor digitale inhoud die niet op een materiële drager wordt geleverd, vervalt het
          herroepingsrecht wanneer de uitvoering is begonnen met uw voorafgaande uitdrukkelijke
          toestemming en uw erkenning dat u daarmee het herroepingsrecht verliest (richtlijn
          2011/83/EU, artikel 16, m), eveneens omgezet in artikel VI.53 WER). Door te betalen
          en het bestand te downloaden, vraagt u die onmiddellijke levering.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-xl text-zinc-950">Wat wel kan</h2>
        <p className="mt-3">
          Een product met een echt gebrek (verkeerd wapen, beschadigd bij aankomst, foute maat
          door een fout van het atelier) wordt hersteld, opnieuw gemaakt of terugbetaald.
          Meld dat binnen een redelijke termijn na ontvangst via {identity.email}. De
          wettelijke garantie blijft gelden. Deze pagina beperkt die garantie niet.
        </p>
        <p className="mt-3">
          Zie ook de <Link href="/juridisch/algemene-voorwaarden" className="underline">algemene voorwaarden</Link>.
        </p>
      </section>
    </LegalDocument>
  );
}
