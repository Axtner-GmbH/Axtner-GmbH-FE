/** Own, simplified technical illustrations for Ratgeber pages (no third-party artwork). */

export function WaermepumpeKreislauf() {
  const box = "fill-paper stroke-ink";
  return (
    <svg viewBox="0 0 720 400" role="img" aria-labelledby="wp-title wp-desc" className="h-auto w-full rounded-card bg-kalk font-sans">
      <title id="wp-title">Kältekreis einer Wärmepumpe in vier Schritten</title>
      <desc id="wp-desc">
        1. Im Verdampfer nimmt das Kältemittel Umweltwärme auf und verdampft. 2. Der Verdichter erhöht mit Strom Druck und Temperatur.
        3. Im Verflüssiger gibt das Kältemittel die Wärme an das Heizwasser ab. 4. Das Expansionsventil senkt den Druck, der Kreislauf beginnt neu.
      </desc>
      <defs>
        <marker id="wp-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 10 5 0 10z" className="fill-ink" />
        </marker>
      </defs>
      {/* Circuit: warm side (top) red, cold side (bottom) blue */}
      <path d="M200 110 H520" className="stroke-signal" strokeWidth="4" fill="none" markerEnd="url(#wp-arrow)" />
      <path d="M560 150 V250" className="stroke-signal" strokeWidth="4" fill="none" markerEnd="url(#wp-arrow)" />
      <path d="M520 290 H200" className="stroke-wasser" strokeWidth="4" fill="none" markerEnd="url(#wp-arrow)" />
      <path d="M160 250 V150" className="stroke-wasser" strokeWidth="4" fill="none" markerEnd="url(#wp-arrow)" />

      <g fontFamily="inherit" fontSize="15" className="fill-ink">
        <rect x="80" y="60" width="160" height="90" rx="6" className={box} strokeWidth="2" />
        <text x="160" y="96" textAnchor="middle" fontWeight="700">2. Verdichter</text>
        <text x="160" y="120" textAnchor="middle">Strom erhöht Druck</text>
        <text x="160" y="138" textAnchor="middle">und Temperatur</text>

        <rect x="480" y="60" width="160" height="90" rx="6" className={box} strokeWidth="2" />
        <text x="560" y="96" textAnchor="middle" fontWeight="700">3. Verflüssiger</text>
        <text x="560" y="120" textAnchor="middle">Wärme geht an</text>
        <text x="560" y="138" textAnchor="middle">das Heizwasser</text>

        <rect x="480" y="250" width="160" height="90" rx="6" className={box} strokeWidth="2" />
        <text x="560" y="286" textAnchor="middle" fontWeight="700">4. Expansionsventil</text>
        <text x="560" y="310" textAnchor="middle">Druck und Temperatur</text>
        <text x="560" y="328" textAnchor="middle">sinken stark</text>

        <rect x="80" y="250" width="160" height="90" rx="6" className={box} strokeWidth="2" />
        <text x="160" y="286" textAnchor="middle" fontWeight="700">1. Verdampfer</text>
        <text x="160" y="310" textAnchor="middle">Kältemittel nimmt</text>
        <text x="160" y="328" textAnchor="middle">Umweltwärme auf</text>

        <text x="360" y="92" textAnchor="middle" fontWeight="700" className="fill-signal">heißes Gas</text>
        <text x="360" y="322" textAnchor="middle" fontWeight="700" className="fill-wasser">kalte Flüssigkeit</text>
        <text x="30" y="210" fontWeight="700" className="fill-schiefer">Luft, Erde,</text>
        <text x="30" y="228" fontWeight="700" className="fill-schiefer">Wasser</text>
        <text x="600" y="210" fontWeight="700" className="fill-schiefer">Heizung,</text>
        <text x="600" y="228" fontWeight="700" className="fill-schiefer">Warmwasser</text>
      </g>
    </svg>
  );
}
