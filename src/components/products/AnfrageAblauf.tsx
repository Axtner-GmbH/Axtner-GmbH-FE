const SCHRITTE = [
  { title: "Sie senden Ihre Auswahl", text: "Mit ein paar Worten zu Ihrem Vorhaben und Ihrer PLZ. Die Anfrage ist unverbindlich." },
  { title: "Wir klären, was passt", text: "Maße, Anschlüsse und Ausführung besprechen wir mit Ihnen, bei Bedarf vor Ort." },
  { title: "Sie erhalten Ihr Angebot", text: "Mit Preis für die Produkte und, wenn gewünscht, für Montage und Anschluss." },
];

/** What happens after an enquiry (a real sequence, so it is numbered). */
export function AnfrageAblauf({ className, id }: { className?: string; id: string }) {
  return (
    <section aria-labelledby={id} className={className}>
      <h2 id={id} className="text-h3 font-bold">
        So geht es nach Ihrer Anfrage weiter
      </h2>
      <ol className="mt-6 grid gap-6 sm:grid-cols-3">
        {SCHRITTE.map((s, i) => (
          <li key={s.title} className="border-t-2 border-ink pt-4">
            <p className="font-bold">
              <span className="figure mr-2">{i + 1}.</span>
              {s.title}
            </p>
            <p className="mt-1.5 text-sm text-schiefer">{s.text}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-schiefer">Montage übernehmen wir rund um Bad Wörishofen. Wohnen Sie weiter weg, hilft unsere Online-Badplanung.</p>
    </section>
  );
}
