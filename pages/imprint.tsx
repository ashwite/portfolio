// Meine eigene Seite für das Impressum unter /impressum. Ich verlinke sie nur im Footer.

import { PageHeading } from "../shared/layout";
import { T } from "../shared/language";
import { owner } from "../shared/owner";

declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elementName: string]: any;
    }
  }
}

// Ich nenne mich als Anbieterin nach § 5 DDG und § 18 Abs. 1 MStV. Die Angaben kommen aus shared/owner.ts.
export function Imprint() {
  return (
    <>
      <section className="page-intro">
        <p className="eyebrow">RECHTLICHE ANGABEN</p>
        <PageHeading>
          <T>Impressum</T>
        </PageHeading>
      </section>
      <div className="legal-content">
        <h2>Angaben gemäß § 5 DDG</h2>
        <p>{owner.name}</p>
        <p>{owner.street}</p>
        <p>{owner.city}</p>
        <p>{owner.country}</p>

        <h2>Kontakt</h2>
        <p>
          E-Mail: <a className="text-link" href={`mailto:${owner.email}`}>{owner.email}</a>
        </p>

        <h2>Verantwortlich für den Inhalt nach § 18 Abs. 1 MStV</h2>
        <p>{owner.name}</p>
        <p>
          {owner.street}, {owner.city}
        </p>

        <h2>Hinweis</h2>
        <p>
          Dies ist meine private Portfolio-Website. Ich betreibe sie selbst und
          bin allein für ihre Inhalte verantwortlich.
        </p>
      </div>
    </>
  );
}
