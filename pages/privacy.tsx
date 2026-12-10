// Meine eigene Seite für die Datenschutzerklärung unter /datenschutz. Ich verlinke sie nur im Footer.

import { owner } from "../shared/owner";

// Ich beschreibe, was beim Besuch meiner Website auf GitHub Pages tatsächlich mit Daten passiert.
// Ändere ich etwas an der Technik (Hosting, Speicherung im Browser, eingebundene Dienste), passe ich diese Seite an.
export function Privacy() {
  return (
    <>
      <section className="page-intro" id="datenschutz">
        <p className="eyebrow">RECHTLICHE ANGABEN</p>
        <h2>Datenschutzerklärung</h2>
      </section>
      <div className="legal-content">
        <h2>1. Verantwortliche</h2>

        <p>
          Verantwortlich für die Datenverarbeitung auf dieser Website im Sinne
          der Datenschutz-Grundverordnung (DSGVO) ist:
        </p>
        <p>{owner.name}</p>
        <p>{owner.street}</p>
        <p>{owner.city}</p>
        <p>E-Mail: {owner.email}</p>

        <p>
          Dies ist meine private Portfolio-Website. Ich betreibe sie als
          Privatperson.
        </p>

        <h2>2. Hosting bei GitHub Pages</h2>

        <p>
          Diese Website wird über GitHub Pages bereitgestellt. Anbieter ist
          GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107,
          USA, ein Tochterunternehmen von Microsoft.
        </p>

        <p>
          Wenn Sie die Website aufrufen, überträgt Ihr Browser technisch bedingt
          Daten an die Server von GitHub, insbesondere Ihre IP-Adresse. GitHub
          speichert nach eigenen Angaben die IP-Adressen der Besucherinnen und
          Besucher von GitHub Pages aus Sicherheitsgründen. Auf diese
          Protokollierung habe ich keinen Einfluss.
        </p>

        <p>
          Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes
          Interesse liegt darin, die Website zuverlässig und sicher
          bereitzustellen.
        </p>

        <p>
          Dabei können personenbezogene Daten in die USA übertragen werden.
          Weitere Informationen finden Sie in der{" "}
          <a
            className="text-link"
            href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement"
          >
            Datenschutzerklärung von GitHub
          </a>
          .
        </p>

        <h2>3. Speicherung im Browser (localStorage)</h2>

        <p>
          Diese Website speichert drei Darstellungs-Einstellungen im lokalen
          Speicher (localStorage) Ihres Browsers, damit sie beim nächsten Besuch
          erhalten bleiben:
        </p>

        <ul>
          <li>helle oder dunkle Darstellung</li>
          <li>Animationen an oder aus</li>
          <li>die gewählte Textgröße</li>
        </ul>

        <p>
          Die Werte werden beim Aufruf der Seite und bei jeder Änderung
          gespeichert. Beim ersten Besuch richten sie sich nach den
          Einstellungen Ihres Geräts. Die Werte bleiben in Ihrem Browser und
          werden nicht an mich oder an andere übertragen. Sie enthalten keine
          Angaben, mit denen Sie erkannt werden können.
        </p>

        <p>
          Rechtsgrundlage ist § 25 Abs. 2 Nr. 2 TDDDG, weil die Speicherung
          nötig ist, um die von Ihnen gewählte Darstellung bereitzustellen. Sie
          können die Werte jederzeit löschen, indem Sie in Ihrem Browser die
          Websitedaten für diese Seite entfernen.
        </p>

        <h2>4. Keine Cookies, kein Tracking, keine externen Inhalte</h2>

        <p>
          Diese Website setzt keine Cookies und verwendet keine Analyse- oder
          Trackingdienste.
        </p>

        <p>
          Schriften, Bilder, Stylesheets und Skripte liegen auf derselben
          Website. Es werden keine Inhalte von anderen Servern nachgeladen.
        </p>

        <p>
          Die Website enthält Links zu anderen Seiten, zum Beispiel zu meinen
          Profilen. Erst wenn Sie einen solchen Link anklicken, verlassen Sie
          meine Website. Dann gilt die Datenschutzerklärung des jeweiligen
          Anbieters.
        </p>

        <h2>5. Kontakt per E-Mail</h2>

        <p>
          Wenn Sie mir eine E-Mail schreiben, verarbeite ich Ihre E-Mail-Adresse
          und den Inhalt Ihrer Nachricht, um Ihre Anfrage zu beantworten.
          Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, wenn es um eine
          Bewerbung oder Zusammenarbeit geht, sonst Art. 6 Abs. 1 lit. f DSGVO.
          Ich lösche die Nachricht, sobald sie nicht mehr benötigt wird.
        </p>

        <h2>6. Ihre Rechte</h2>

        <p>Sie haben nach der DSGVO das Recht auf:</p>

        <ul>
          <li>Auskunft über Ihre gespeicherten Daten (Art. 15)</li>
          <li>Berichtigung unrichtiger Daten (Art. 16)</li>
          <li>Löschung (Art. 17)</li>
          <li>Einschränkung der Verarbeitung (Art. 18)</li>
          <li>Datenübertragbarkeit (Art. 20)</li>
          <li>
            Widerspruch gegen eine Verarbeitung auf Grundlage von Art. 6 Abs. 1
            lit. f DSGVO (Art. 21)
          </li>
        </ul>

        <p>
          Wenden Sie sich dafür an die oben genannte E-Mail-Adresse. Sie haben
          außerdem das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu
          beschweren (Art. 77 DSGVO), zum Beispiel beim Landesbeauftragten für
          den Datenschutz und die Informationsfreiheit Baden-Württemberg.
        </p>

        <h2>7. Aktualität</h2>

        <p>
          Ich passe diese Datenschutzerklärung an, wenn sich die Website oder
          die rechtlichen Anforderungen ändern. Stand: Dezember 2026.
        </p>
      </div>
    </>
  );
}
