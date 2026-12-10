# Startseite: offene Punkte für Axtner

Stand: 08.12.2026. Diese Angaben fehlen noch oder sind nicht bestätigt. Auf der Startseite steht kein `[PRÜFEN]`-Text mehr: Die betroffenen Elemente sind ausgeblendet oder neutral formuliert, bis die Angabe da ist.

| Nr. | Was fehlt | Wo eintragen | Was die Seite bis dahin zeigt |
|---|---|---|---|
| 1 | Straße und Hausnummer des Betriebs | `src/content/settings.ts` → `street` | Adresse ohne Straßenzeile (nur Firma, PLZ, Ort) |
| 2 | Genaue Koordinaten des Betriebs | `src/content/settings.ts` → `geo` | Ortsmitte Bad Wörishofen (nur in den strukturierten Daten) |
| 3 | Richtwerte des Bad-Budgetrechners (Preisrahmen je Größe, Ausstattung, Vorhaben) | Budgetregeln in `src/content/catalog.ts` | **Beispielwerte, nicht von Axtner bestätigt** – der Rechner zeigt sie als unverbindlichen Richtwert |
| 4 | Datum, zu dem die Richtwerte gelten („Stand“) | `src/content/home/budget.ts` → `result.stand` | Zeile „Stand“ ist ausgeblendet |
| 5 | Jahr des Generationswechsels (Luca La Gaipa übernimmt die Geschäftsführung) | `src/content/home.ts` → `story.milestones` | Meilenstein ist entfernt |
| 6 | Jahr und genaue Bezeichnung der Partnerschaft mit den ELEMENTS-Ausstellungen | `src/content/home.ts` → `story.milestones` | Meilenstein ist entfernt |
| 7 | Eigene Fotos für die Meilensteine (Gründung, Heute) | Bildanfragen `story-gruendung`, `story-generationen` in `.ai/image-requests.md` | Stimmungsbilder |
| 8 | Begleitet Axtner Termine in der ELEMENTS-Ausstellung persönlich? | `src/content/home/ablauf.ts`, Schritt 2 | Schritt nennt nur, dass man Produkte dort ansehen kann |
| 9 | Adressen und Öffnungszeiten der Ausstellungen Kaufbeuren und Memmingen | `src/components/home/ausstellung/` | Abschnitt ist nicht eingebunden |
| 10 | Typische Dauer einer Badsanierung; Zeitplan im Angebot | `src/content/home/faq.ts` → `bad-dauer` | Antwort ohne Zeitangabe |
| 11 | Empfohlener Wartungsabstand, Wartungsvertrag | `src/content/home/faq.ts` → `heizung-wartung` | Antwort ohne Abstand und ohne Vertrag |
| 12 | Einzugsgebiet (Orte oder Umkreis) | `src/content/home/faq.ts` → `einzugsgebiet` | „Klären wir in einem Anruf“ |
| 13 | Erreichbarkeit im Störfall, Notdienst außerhalb der Öffnungszeiten | `src/content/home/faq.ts` → `heizung-stoerung` | Antwort ohne Notdienst-Aussage |
| 14 | Bietet Axtner Klimaanlagen an? | – | Klima ist von der Startseite entfernt (Hero, Rechner, Links). Menü, Klima-Planer und die Seite „Lüftung, Klima und Kälte“ gibt es weiterhin |
| 15 | Zuordnung der Heizungsmarken (welches System von Buderus, Brötje, Fröling) | `src/content/home/heizung.ts` → `marken` | Marken stehen ohne Zuordnung nebeneinander |
| 16 | Förderhöhe für die neue Heizung (Prozent oder Betrag) | `src/content/home/heizung.ts` → `foerderung` | Hinweis ohne Zahlen, Link zur Förderseite |
| 17 | Reale Referenzprojekte (Vorher/Nachher) | `src/config/features.ts` → `vorherNachher` | Abschnitt ist ausgeschaltet |
| 18 | Lizenzlage der Strompreisdaten (SMARD) und Kennzahl zur Wärmepumpen-Effizienz bei der Tagestemperatur | `src/content/home/heizwetter.ts` | Strompreis mit Quellenangabe; keine Effizienz-Zahl |

Andere Seiten (Leistungsseiten, Ratgeber, Rechner, Klima-Planer) enthalten weiterhin sichtbare `[PRÜFEN]`-Markierungen. Diese Liste gilt nur für die Startseite.
