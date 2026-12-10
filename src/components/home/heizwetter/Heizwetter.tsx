import type { CSSProperties, ReactNode } from "react";
import { heizwetter as copy } from "@/content/home/heizwetter";
import { getDayAheadPrices } from "@/lib/live/strompreis";
import { getTemperature } from "@/lib/live/wetter";
import type { LiveResult, PriceData, TemperatureData } from "@/lib/live/types";
import { LinkButton } from "@/components/ui/Button";
import { PreisKurve } from "./PreisKurve";
import { TemperaturKurve } from "./TemperaturKurve";
import { berlinTime, cheapestRun, ctPerKwh, extremes, fill, longDay, num1, onHourAxis } from "./format";

/** Drawing-sheet ground: paper white with a fine 20 px grid. */
const GRID: CSSProperties = {
  backgroundImage:
    "linear-gradient(to right, rgb(7 6 4 / 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgb(7 6 4 / 0.045) 1px, transparent 1px)",
  backgroundSize: "20px 20px",
};

/** External link. Inside a sentence it stays inline; on its own line (`block`) it gets a 44 px touch target. */
function External({ href, children, block = false }: { href: string; children: ReactNode; block?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`font-semibold text-wasser underline decoration-1 underline-offset-4 hover:decoration-2 ${block ? "inline-flex min-h-11 items-center" : ""}`}
    >
      {children}
      <span className="sr-only"> {copy.sources.externalHint}</span>
    </a>
  );
}

/** Shown instead of a chart when a source has never answered: one sentence and the way to the source. Never an empty box. */
function Unavailable({ text, link }: { text: string; link: { label: string; href: string } }) {
  return (
    <div className="mt-6 border-l-2 border-ink/30 pl-4">
      <p className="measure text-ink-700">{text}</p>
      <p className="mt-1">
        <External href={link.href} block>
          {link.label}
        </External>
      </p>
    </div>
  );
}

function Stale({ fetchedAt }: { fetchedAt: string }) {
  return (
    <p className="mt-4 border-l-2 border-signal pl-3 text-sm text-ink-700">{fill(copy.stale, { zeit: berlinTime(fetchedAt) })}</p>
  );
}

function Stand({ result }: { result: LiveResult<unknown> }) {
  if (result.status === "unavailable") return null;
  return (
    <>
      {" "}
      <time dateTime={result.fetchedAt} className="figure font-semibold whitespace-nowrap text-ink">
        {fill(copy.sources.stand, { zeit: berlinTime(result.fetchedAt) })}
      </time>
    </>
  );
}

/** Position of a moment on the 0–24 hour axis in Europe/Berlin, e.g. 11.25 for 11:15. */
function hourPosition(iso: string) {
  const [h, m] = berlinTime(iso).split(":").map(Number);
  return h + m / 60;
}

function TemperaturPanel({ result }: { result: LiveResult<TemperatureData> }) {
  const c = copy.temperature;
  if (result.status === "unavailable") return <Unavailable text={c.unavailable} link={c.unavailableLink} />;
  const { now, today, tomorrow } = result.data;
  const zeit = berlinTime(now.t);
  const caption =
    now.kind === "stundenwert"
      ? fill(c.captionHourly, { zeit })
      : now.station && now.station.km !== null
        ? fill(c.captionStation, { zeit, station: now.station.name, km: now.station.km })
        : fill(c.captionNoStation, { zeit });
  const a = extremes(today);
  const b = extremes(tomorrow);
  return (
    <>
      {result.status === "stale" && <Stale fetchedAt={result.fetchedAt} />}
      <div className="mt-3">
        <TemperaturKurve
          now={num1(now.v)}
          nowCaption={caption}
          today={onHourAxis(today)}
          tomorrow={onHourAxis(tomorrow)}
          nowPos={Math.min(23.99, hourPosition(result.fetchedAt))}
          labels={c.labels}
        />
      </div>
      <p className="measure mt-1 text-sm text-ink-700">
        {fill(c.range, { min: num1(a.min.v), minH: a.min.h, max: num1(a.max.v), maxH: a.max.h, min2: num1(b.min.v), max2: num1(b.max.v) })}
      </p>
    </>
  );
}

function PreisPanel({ result }: { result: LiveResult<PriceData> }) {
  const c = copy.price;
  if (result.status === "unavailable") return <Unavailable text={c.unavailable} link={c.unavailableLink} />;
  const hours = result.data.hours.map((p) => ({ ...p, v: ctPerKwh(p.v) }));
  const at = Date.parse(result.fetchedAt);
  const nowIndex = hours.findIndex((p) => {
    const start = Date.parse(p.t);
    return at >= start && at < start + 3_600_000;
  });
  const cheap = cheapestRun(hours, 3);
  return (
    <>
      {result.status === "stale" && <Stale fetchedAt={result.fetchedAt} />}
      <div className="mt-3">
        <PreisKurve
          now={nowIndex >= 0 ? num1(hours[nowIndex].v) : null}
          nowCaption={nowIndex >= 0 ? fill(c.nowCaption, { von: hours[nowIndex].h, bis: hours[nowIndex].h + 1 }) : ""}
          hours={hours.map(({ h, v }) => ({ h, v }))}
          cheapest={cheap ? { start: cheap.start, end: cheap.end } : null}
          nowIndex={nowIndex}
          labels={c.labels}
        />
      </div>
      {cheap && (
        <p className="measure mt-1 text-sm text-ink-700">
          {fill(c.cheapest, { von: hours[cheap.start].h, bis: hours[cheap.end].h + 1, v: num1(cheap.mean) })}
        </p>
      )}
    </>
  );
}

function Tabelle({ temp, price }: { temp: LiveResult<TemperatureData>; price: LiveResult<PriceData> }) {
  const t = copy.table;
  const tempData = temp.status === "unavailable" ? null : temp.data;
  const priceData = price.status === "unavailable" ? null : price.data;
  const day = tempData?.day ?? priceData?.day;
  if (!day) return null;
  const hours = Array.from({ length: 24 }, (_, h) => h);
  const at = (points: { h: number; v: number }[] | undefined, h: number) => points?.find((p) => p.h === h);
  const cell = (v: number | undefined) => (v === undefined ? <span className="text-schiefer">{t.empty}</span> : num1(v));
  const th = "border-b border-ink/30 px-3 py-2 text-left align-bottom font-semibold";
  const td = "border-b border-ink/12 px-3 py-2 text-right";
  return (
    <details className="group/t mt-2">
      <summary className="label inline-flex list-none [&::-webkit-details-marker]:hidden min-h-11 cursor-pointer items-center gap-2 text-wasser underline decoration-1 underline-offset-4 hover:decoration-2">
        <svg aria-hidden viewBox="0 0 12 12" className="size-3 transition-transform duration-(--duration-short) ease-(--ease-settle) group-open/t:rotate-45">
          <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
        {t.summary}
      </summary>
      <div className="mt-3 overflow-x-auto border border-ink/30 bg-keramik" tabIndex={0} role="region" aria-label={t.summary}>
        <table className="figure w-full min-w-[34rem] border-collapse text-sm font-medium">
          <caption className="px-3 py-3 text-left font-sans text-sm font-normal text-schiefer">
            {fill(t.caption, { tag: longDay(day) })}
          </caption>
          <thead>
            <tr>
              <th scope="col" className={th}>{t.hour}</th>
              {tempData && <th scope="col" className={`${th} text-right`}>{t.tempToday}</th>}
              {tempData && <th scope="col" className={`${th} text-right`}>{t.tempTomorrow}</th>}
              {priceData && <th scope="col" className={`${th} text-right`}>{t.priceToday}</th>}
            </tr>
          </thead>
          <tbody>
            {hours.map((h) => {
              const p = at(priceData?.hours, h);
              return (
                <tr key={h}>
                  <th scope="row" className="border-b border-ink/12 px-3 py-2 text-left font-medium whitespace-nowrap">
                    {fill(t.hourCell, { h })}
                  </th>
                  {tempData && <td className={td}>{cell(at(tempData.today, h)?.v)}</td>}
                  {tempData && <td className={td}>{cell(at(tempData.tomorrow, h)?.v)}</td>}
                  {priceData && <td className={td}>{cell(p ? ctPerKwh(p.v) : undefined)}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/** Registration mark in a corner of the sheet. */
function Corner({ className }: { className: string }) {
  return <span aria-hidden className={`pointer-events-none absolute size-3 border-ink ${className}`} />;
}

/**
 * Homepage section 5 "Heizwetter heute": outdoor temperature (DWD via Bright Sky) and today's day-ahead
 * electricity price (SMARD), drawn like a technical sheet. Data is fetched and cached on the server
 * (15 minutes, see src/lib/live); the browser contacts no third party.
 */
export default async function Heizwetter() {
  const [temp, price] = await Promise.all([getTemperature(), getDayAheadPrices()]);
  const day = temp.status !== "unavailable" ? temp.data.day : price.status !== "unavailable" ? price.data.day : null;
  const s = copy.sources;
  const m = copy.meaning;

  return (
    <section aria-labelledby="heizwetter-titel" className="section-y bg-keramik" style={GRID}>
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <h2 id="heizwetter-titel" className="text-h2 font-bold">
              {copy.heading}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {day && <p className="figure text-sm font-semibold text-schiefer">{longDay(day)}</p>}
            <LinkButton href={m.cta.href} variant="outline">
              {m.cta.label}
            </LinkButton>
          </div>
        </div>

        <div className="relative mt-6 border border-ink/35">
          <Corner className="-top-1.5 -left-1.5 border-t border-l" />
          <Corner className="-top-1.5 -right-1.5 border-t border-r" />
          <Corner className="-bottom-1.5 -left-1.5 border-b border-l" />
          <Corner className="-right-1.5 -bottom-1.5 border-r border-b" />

          <div className="grid lg:grid-cols-2">
            <div className="min-w-0 p-5 md:px-7 md:py-5">
              <h3 className="text-h3 font-bold">{copy.temperature.heading}</h3>
              <TemperaturPanel result={temp} />
            </div>
            <div className="min-w-0 border-t border-ink/35 p-5 md:px-7 md:py-5 lg:border-t-0 lg:border-l">
              <h3 className="text-h3 font-bold">{copy.price.heading}</h3>
              <p className="mt-1 text-sm text-schiefer">{copy.price.sub}</p>
              <PreisPanel result={price} />
            </div>
          </div>


          <div className="border-t border-ink/35 px-5 py-3 text-[0.8125rem] text-schiefer md:px-7">
            <h3 className="sr-only">{s.heading}</h3>
            <ul className="grid gap-x-12 gap-y-2 leading-6 lg:grid-cols-2">
              <li>
                <External href={s.weather.href}>{s.weather.text}</External>, <External href={s.licence.href}>{s.licence.label}</External>. {s.weather.note}
                <Stand result={temp} />
              </li>
              <li>
                {s.price.prefix} <External href={s.price.href}>{s.price.text}</External>, <External href={s.licence.href}>{s.licence.label}</External>. {s.price.note}
                <Stand result={price} />
              </li>
            </ul>
          </div>
        </div>

        <Tabelle temp={temp} price={price} />
      </div>
    </section>
  );
}
