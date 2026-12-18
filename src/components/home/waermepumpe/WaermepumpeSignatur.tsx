import { WaermepumpeBuehne } from "./WaermepumpeBuehne";
import { getWaermepumpeDaten } from "./daten";

/** Signature interaction of the Wärmepumpe service page: the heat pump scene, in its own dark section. */
export async function WaermepumpeSignatur() {
  const daten = await getWaermepumpeDaten();
  if (!daten || daten.stationen.length !== 4) return null;
  return (
    <section aria-labelledby="wp-szene-titel" className="section-y bg-ink text-keramik">
      <div className="container-x">
        <h2 id="wp-szene-titel" className="max-w-3xl text-h2 font-bold">
          So arbeitet Ihre Wärmepumpe an einem Wintertag
        </h2>
        <p className="measure mt-4 text-lead text-keramik/80">
          Stellen Sie die Außentemperatur und Ihre Heizflächen ein. Je kleiner der Abstand zwischen beiden Temperaturen, desto weniger Strom braucht die
          Wärmepumpe.
        </p>
        <div className="mt-12">
          <WaermepumpeBuehne stationen={daten.stationen} schluss={daten.schluss} />
        </div>
      </div>
    </section>
  );
}
