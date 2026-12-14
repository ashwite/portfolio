// Hier startet meine Website: React wird in index.html eingehängt, und die Routen legen fest, welche Adresse welche Seite zeigt.
// Die Startseite besteht aus Bereichen im Ordner homepage/, eigene Seiten liegen in pages/, die Projekte in projects/.
// Was überall gebraucht wird (Sprache, Header, Footer, Scroll-Effekte), liegt in shared/.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "../style.css";
import { PageEffects } from "../shared/effects";
import { Header } from "../shared/layout";
import { Footer } from "../homepage/footer";
import { CornerBar } from "../shared/corner";
import { PreferencesProvider } from "../shared/language";
import { StartPage } from "../homepage/home";
import { Construction } from "./construction";
import { Imprint } from "./imprint";
import { Privacy } from "./privacy";
import { ProjectDetail } from "./project";

// Ich setze jede Seite in denselben Rahmen: Effekte, Sprunglink, Menü, Inhalt und Footer.
// Großgeschriebene Namen wie Header stehen in JSX für eigene React-Komponenten.
function App() {
  return (
      <PreferencesProvider>
        <PageEffects />
        {/* Ich biete einen Sprung direkt zum Inhalt an. href verweist auf die ID content unten. */}
        <a className="skip-link" href="#content">
          Zum Inhalt
        </a>
        <Header />
        <div id="content" tabIndex={-1}>
          {/* Ich lasse Routes die Adresse mit den path-Angaben vergleichen. Es zeigt das element der ersten passenden Route an.
              Bei /projekte/:id steht :id als Platzhalter für die ID eines Projekts. */}
          <Routes>
            <Route path="/" element={<StartPage />} />
            {/* Meine alten Seiten /projekte und /person gibt es nicht mehr. Wer ihre Adresse aufruft, leite ich mit Navigate zum passenden Abschnitt der Startseite um.
                replace ersetzt dabei den Eintrag im Verlauf, damit der Zurück-Knopf nicht wieder auf die alte Adresse führt. */}
            <Route path="/projekte" element={<Navigate to="/#seiten-projektfetzen" replace />} />
            <Route path="/person" element={<Navigate to="/#seiten-ueber-mich" replace />} />
            {/* Impressum, Datenschutz und die Projektseiten sind fertig und haben eigene Seiten. */}
            <Route path="/impressum" element={<main className="inner-page"><Imprint /></main>} />
            <Route path="/datenschutz" element={<main className="inner-page"><Privacy /></main>} />
            <Route path="/projekte/:id" element={<main className="inner-page"><ProjectDetail /></main>} />
            {/* Meine Baustellen-Seite. Solange ich go deeper überarbeite,
                leite ich seine Adresse mit Navigate hierher um. Die fertige Seite liegt schon in pages/.
                Ist eine Seite fertig, tausche ich ihre Navigate-Zeile wieder gegen die Seite aus, z. B.
                <Route path="/impressum" element={<main className="inner-page"><Imprint /></main>} /> mit import { Imprint } from "./imprint". */}
            <Route path="/construction" element={<main className="construction-page"><Construction /></main>} />
            <Route path="/go-deeper" element={<Navigate to="/construction" replace />} />
            {/* Der Stern * fängt alle anderen Adressen ab und zeigt die Startseite. */}
            <Route path="*" element={<StartPage />} />
          </Routes>
        </div>
        <Footer />
        <CornerBar />
      </PreferencesProvider>
  );
}
// Ich starte React im HTML-Element mit der ID root. Mit ! sage ich TypeScript, dass es beim Start vorhanden ist.
const root = createRoot(document.getElementById("root")!);
// Ich schalte mit StrictMode zusätzliche Prüfungen für die Entwicklung ein. BrowserRouter stellt die Adresse für die Routen bereit.
root.render(
  <StrictMode>
    {/* basename ist der Pfad aus base in vite.config.mts. So passen die Routen auch unter /portfolio/. */}
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
// Ich räume die bisherige React-Ansicht auf, wenn Vite diese Datei im Entwicklungsmodus neu lädt.
import.meta.hot?.dispose(() => root.unmount());
