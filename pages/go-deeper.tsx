// Meine eigene Seite „go deeper“ unter /go-deeper. Ich verlinke sie nur im Footer.

import { PageHeading } from "../shared/layout";
import { T } from "../shared/language";

// Ich zeige hier eine Überschrift und einen kurzen Text. Später kommt hier alles hin, was tiefer geht als die Startseite.
// PageHeading macht daraus automatisch eine h1, weil das eine eigene Seite ist.
export function GoDeeper() {
  return (
    <section className="page-intro">
      <PageHeading>go deeper</PageHeading>
      <p className="page-lead">
        <T>Hier kommt bald mehr.</T>
      </p>
    </section>
  );
}
