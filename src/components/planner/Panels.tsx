"use client";

import { RealRender } from "./RealRender";
import Link from "next/link";
import { useId, useMemo, useState, type ReactNode } from "react";
import type { CatalogCategory, RoomType } from "@/lib/data/types";
import { categoryLabels, roomLabels } from "@/content/catalog";
import { areaM2, formatMm, perimeter, planBounds, rectRoom, walls } from "@/lib/planner/geometry";
import type { Room } from "@/lib/planner/schema";
import { sceneCapture, usePlanner } from "@/lib/planner/store";
import { cn, formatEuro } from "@/lib/utils";
import { ProductThumb } from "@/components/products/ProductCard";

/* ───────── small form helpers ───────── */
export function Section({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("border-b border-stone-200 px-5 py-5", className)}>
      <h2 className="text-sm font-semibold text-schiefer">{title}</h2>
      <div className="mt-4 space-y-3">{children}</div>
    </section>
  );
}

const inputCls = "h-10 w-full rounded-lg border border-stone-300 bg-paper px-3 text-sm focus:border-ink";

/** Number input in a display unit (m or cm) that stores millimetres. Commits on blur/Enter. */
export function MmField({ label, value, onChange, unit = "m", min, max }: { label: string; value: number; onChange: (mm: number) => void; unit?: "m" | "cm"; min?: number; max?: number }) {
  const id = useId();
  const factor = unit === "m" ? 1000 : 10;
  const shown = (value / factor).toLocaleString("de-DE", { maximumFractionDigits: unit === "m" ? 2 : 0 });
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft === null) return;
    const n = Number(draft.replace(",", "."));
    if (Number.isFinite(n)) {
      let mm = Math.round(n * factor);
      if (min !== undefined) mm = Math.max(min, mm);
      if (max !== undefined) mm = Math.min(max, mm);
      onChange(mm);
    }
    setDraft(null);
  };
  return (
    <label htmlFor={id} className="block">
      <span className="text-xs font-bold">{label}</span>
      <span className="mt-1 flex items-center gap-2">
        <input id={id} inputMode="decimal" className={inputCls} value={draft ?? shown} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()} />
        <span className="w-6 text-xs text-schiefer">{unit}</span>
      </span>
    </label>
  );
}

function SmallButton({ children, onClick, variant = "default", disabled }: { children: ReactNode; onClick: () => void; variant?: "default" | "primary" | "danger"; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-bold transition-colors disabled:opacity-40",
        variant === "primary" && "bg-ink text-paper hover:bg-ink-700",
        variant === "default" && "border border-stone-300 bg-paper hover:border-ink",
        variant === "danger" && "border border-red/30 text-red hover:bg-red-50",
      )}
    >
      {children}
    </button>
  );
}

const isRect = (r: Room) => r.points.length === 4 && walls(r).every((w) => Math.abs(Math.sin(w.angle * 2)) < 1e-6);

function RoomPicker() {
  const plan = usePlanner((s) => s.plan)!;
  const selection = usePlanner((s) => s.selection);
  const select = usePlanner((s) => s.select);
  if (plan.rooms.length < 2) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {plan.rooms.map((r) => (
        <button
          key={r.id}
          type="button"
          onClick={() => select({ kind: "room", id: r.id })}
          aria-pressed={selection?.kind === "room" && selection.id === r.id}
          className="rounded-full border border-stone-300 px-3 py-1.5 text-xs font-bold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
        >
          {r.name || roomLabels[r.type]}
        </button>
      ))}
    </div>
  );
}

function useCurrentRoom() {
  const plan = usePlanner((s) => s.plan)!;
  const selection = usePlanner((s) => s.selection);
  if (selection?.kind === "room" || selection?.kind === "wall") return plan.rooms.find((r) => r.id === selection.id) ?? plan.rooms[0];
  return plan.rooms[0];
}

/* ───────── Step 1: Grundriss ───────── */
export function PanelGrundriss() {
  const plan = usePlanner((s) => s.plan)!;
  const selection = usePlanner((s) => s.selection);
  const { addRoom, updateRoom, deleteRoom, select } = usePlanner.getState();
  const [type, setType] = useState<RoomType>(plan.mode === "bad" ? "bad" : "wohnen");
  const [w, setW] = useState(3000);
  const [d, setD] = useState(2500);
  const room = selection?.kind === "room" ? plan.rooms.find((r) => r.id === selection.id) : undefined;

  const add = () => {
    const b = planBounds(plan);
    const x = plan.rooms.length ? b.maxX : 0;
    addRoom({ name: roomLabels[type], type, points: rectRoom(x, plan.rooms.length ? b.minY : 0, w, d), height: 2500, floorMaterial: type === "bad" || type === "wc" ? "fliese-weiss-60" : "eiche-natur", wallMaterial: type === "bad" || type === "wc" ? "fliese-weiss-60" : "farbe-weiss" });
  };

  return (
    <>
      <Section title="Raum hinzufügen">
        <label className="block">
          <span className="text-xs font-bold">Raumtyp</span>
          <select className={cn(inputCls, "mt-1")} value={type} onChange={(e) => setType(e.target.value as RoomType)}>
            {Object.entries(roomLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <MmField label="Breite" value={w} onChange={setW} min={800} max={20000} />
          <MmField label="Länge" value={d} onChange={setD} min={800} max={20000} />
        </div>
        <SmallButton variant="primary" onClick={add}>
          + Raum hinzufügen
        </SmallButton>
      </Section>

      <Section title="Räume">
        {plan.rooms.length === 0 && <p className="text-sm text-schiefer">Noch keine Räume.</p>}
        <ul className="space-y-1">
          {plan.rooms.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                onClick={() => select({ kind: "room", id: r.id })}
                className={cn("flex w-full justify-between rounded-lg px-3 py-2 text-left text-sm", room?.id === r.id ? "bg-ink text-paper" : "hover:bg-stone-100")}
              >
                <span className="font-bold">{r.name || roomLabels[r.type]}</span>
                <span className="opacity-70">{areaM2(r).toLocaleString("de-DE")} m²</span>
              </button>
            </li>
          ))}
        </ul>
      </Section>

      {room && (
        <Section title="Gewählter Raum">
          <label className="block">
            <span className="text-xs font-bold">Name</span>
            <input className={cn(inputCls, "mt-1")} value={room.name} maxLength={60} onChange={(e) => updateRoom(room.id, { name: e.target.value })} />
          </label>
          <label className="block">
            <span className="text-xs font-bold">Raumtyp</span>
            <select className={cn(inputCls, "mt-1")} value={room.type} onChange={(e) => updateRoom(room.id, { type: e.target.value as RoomType })}>
              {Object.entries(roomLabels).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          {isRect(room) && (
            <div className="grid grid-cols-2 gap-3">
              <MmField
                label="Breite"
                value={walls(room)[0].length}
                min={800}
                max={20000}
                onChange={(v) => updateRoom(room.id, { points: rectRoom(Math.min(...room.points.map((p) => p[0])), Math.min(...room.points.map((p) => p[1])), v, walls(room)[1].length) })}
              />
              <MmField label="Länge" value={walls(room)[1].length} min={800} max={20000} onChange={(v) => updateRoom(room.id, { points: rectRoom(Math.min(...room.points.map((p) => p[0])), Math.min(...room.points.map((p) => p[1])), walls(room)[0].length, v) })} />
            </div>
          )}
          <MmField label="Raumhöhe" unit="cm" value={room.height} min={2000} max={4500} onChange={(v) => updateRoom(room.id, { height: v })} />
          <p className="text-xs text-schiefer">
            Fläche {areaM2(room).toLocaleString("de-DE")} m², Umfang {formatMm(perimeter(room))}
          </p>
          <p className="text-xs text-schiefer">Tipp: Doppelklick auf eine Wand fügt eine Ecke ein (z. B. für L-Formen), Doppelklick auf eine Ecke entfernt sie.</p>
          <SmallButton variant="danger" onClick={() => deleteRoom(room.id)}>
            Raum löschen
          </SmallButton>
        </Section>
      )}
    </>
  );
}

/* ───────── Step 2: Ausbau (Türen, Fenster, Materialien) ───────── */
export function PanelAusbau() {
  const plan = usePlanner((s) => s.plan)!;
  const selection = usePlanner((s) => s.selection);
  const materials = usePlanner((s) => s.catalog.materials);
  const { addOpening, updateOpening, deleteSelection, updateRoom } = usePlanner.getState();
  const room = useCurrentRoom();
  const opening = selection?.kind === "opening" ? plan.openings.find((o) => o.id === selection.id) : undefined;
  const wall = selection?.kind === "wall" ? walls(plan.rooms.find((r) => r.id === selection.id)!)[selection.wall] : undefined;

  return (
    <>
      <Section title="Türen & Fenster">
        {!wall && !opening && <p className="text-sm text-schiefer">Klicken Sie im Grundriss auf eine Wand, um dort eine Tür oder ein Fenster einzusetzen. Vorhandene Öffnungen können Sie entlang der Wand ziehen.</p>}
        {wall && selection?.kind === "wall" && (
          <>
            <p className="text-sm">
              Wand {selection.wall + 1}, {formatMm(wall.length)}
            </p>
            <div className="flex flex-wrap gap-2">
              <SmallButton variant="primary" onClick={() => addOpening({ roomId: selection.id, wall: selection.wall, kind: "door", offset: Math.max(500, wall.length / 2), width: Math.min(885, wall.length - 200), height: 2010, sill: 0 })}>
                + Tür
              </SmallButton>
              <SmallButton variant="primary" onClick={() => addOpening({ roomId: selection.id, wall: selection.wall, kind: "window", offset: wall.length / 2, width: Math.min(1000, wall.length - 200), height: 1200, sill: 900 })}>
                + Fenster
              </SmallButton>
            </div>
          </>
        )}
        {opening && (
          <>
            <p className="text-sm font-bold">{opening.kind === "door" ? "Tür" : "Fenster"}</p>
            <div className="grid grid-cols-2 gap-3">
              <MmField label="Breite" unit="cm" value={opening.width} min={300} max={5000} onChange={(v) => updateOpening(opening.id, { width: v })} />
              <MmField label="Höhe" unit="cm" value={opening.height} min={300} max={3000} onChange={(v) => updateOpening(opening.id, { height: v })} />
              {opening.kind === "window" && <MmField label="Brüstung" unit="cm" value={opening.sill} min={0} max={2500} onChange={(v) => updateOpening(opening.id, { sill: v })} />}
              <MmField label="Abstand Ecke" unit="cm" value={opening.offset - opening.width / 2} min={0} onChange={(v) => updateOpening(opening.id, { offset: v + opening.width / 2 })} />
            </div>
            <SmallButton variant="danger" onClick={deleteSelection}>
              Entfernen
            </SmallButton>
          </>
        )}
      </Section>

      {room && (
        <Section title={`Böden & Wände: ${room.name || roomLabels[room.type]}`}>
          <RoomPicker />
          <MaterialPicker label="Boden" value={room.floorMaterial} options={materials.filter((m) => m.type !== "paint" && m.type !== "wallpaper")} onChange={(id) => updateRoom(room.id, { floorMaterial: id })} />
          <MaterialPicker label="Wände" value={room.wallMaterial} options={materials.filter((m) => m.type !== "wood")} onChange={(id) => updateRoom(room.id, { wallMaterial: id })} />
        </Section>
      )}
    </>
  );
}

function MaterialPicker({ label, value, options, onChange }: { label: string; value: string; options: { id: string; name: string; color: string; accent?: string; pricePerM2: number }[]; onChange: (id: string) => void }) {
  const current = options.find((o) => o.id === value);
  return (
    <fieldset>
      <legend className="text-xs font-bold">
        {label}: <span className="font-normal">{current?.name ?? "–"}</span>
      </legend>
      <div className="mt-2 grid grid-cols-6 gap-2">
        {options.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onChange(m.id)}
            aria-pressed={m.id === value}
            title={`${m.name}, ca. ${formatEuro(m.pricePerM2)}/m²`}
            className="aspect-square rounded-lg border-2 border-transparent transition-transform hover:scale-110 aria-pressed:border-red"
            style={{ background: m.accent ? `linear-gradient(135deg, ${m.color} 60%, ${m.accent})` : m.color }}
          >
            <span className="sr-only">{m.name}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/* ───────── Step 3: Einrichten ───────── */
export function PanelEinrichten() {
  const plan = usePlanner((s) => s.plan)!;
  const selection = usePlanner((s) => s.selection);
  const catalog = usePlanner((s) => s.catalog);
  const productMap = usePlanner((s) => s.productMap);
  const { addItem, updateItem, duplicateItem, deleteSelection, furnish } = usePlanner.getState();
  const room = useCurrentRoom();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CatalogCategory | "">("");
  const [onlyRoom, setOnlyRoom] = useState(true);
  const item = selection?.kind === "item" ? plan.items.find((i) => i.id === selection.id) : undefined;
  const product = item && productMap.get(item.productSlug);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return catalog.products.filter((p) => (!onlyRoom || !room || p.roomTypes.includes(room.type)) && (!cat || p.category === cat) && (!s || `${p.name} ${p.categoryLabel}`.toLowerCase().includes(s)));
  }, [catalog.products, q, cat, onlyRoom, room]);
  const packages = catalog.stylePackages.filter((p) => room && p.roomType === room.type);

  return (
    <>
      {item && product && (
        <Section title="Gewähltes Objekt" className="bg-stone-50">
          <p className="text-sm font-bold">{product.name}</p>
          {product.variants.length > 1 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Ausführung">
              {product.variants.map((v) => (
                <button key={v.id} type="button" onClick={() => updateItem(item.id, { variant: v.id })} aria-pressed={item.variant === v.id} title={v.label} className="size-8 rounded-full border-2 border-stone-300 aria-pressed:border-red" style={{ background: v.color }}>
                  <span className="sr-only">{v.label}</span>
                </button>
              ))}
            </div>
          )}
          <div className="grid grid-cols-3 gap-2">
            <MmField label="X" value={item.x} onChange={(v) => updateItem(item.id, { x: v })} />
            <MmField label="Y" value={item.y} onChange={(v) => updateItem(item.id, { y: v })} />
            <label className="block">
              <span className="text-xs font-bold">Drehung</span>
              <input type="number" step={15} className={cn(inputCls, "mt-1")} value={Math.round(item.rotation)} onChange={(e) => updateItem(item.id, { rotation: ((Number(e.target.value) % 360) + 360) % 360 })} />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <SmallButton onClick={() => updateItem(item.id, { rotation: (item.rotation + 90) % 360 })}>↻ 90°</SmallButton>
            <SmallButton onClick={() => duplicateItem(item.id)}>Duplizieren</SmallButton>
            <SmallButton variant="danger" onClick={deleteSelection}>
              Löschen
            </SmallButton>
          </div>
          <Link href={`/produkte/${product.slug}`} target="_blank" className="block text-xs font-semibold text-wasser underline">
            Produktdetails ({formatEuro(product.price)})
          </Link>
        </Section>
      )}

      {room && packages.length > 0 && (
        <Section title="Automatisch einrichten">
          <RoomPicker />
          <p className="text-xs text-schiefer">Wählen Sie einen Stil – wir stellen passende Produkte an sinnvolle Stellen. Vorhandene Objekte im Raum werden ersetzt.</p>
          <div className="grid grid-cols-2 gap-2">
            {packages.map((p) => (
              <SmallButton key={p.id} onClick={() => furnish(room.id, p.id)}>
                {p.name}
              </SmallButton>
            ))}
          </div>
        </Section>
      )}

      <Section title="Katalog">
        <input type="search" placeholder="Produkt suchen" aria-label="Produkt suchen" className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="grid grid-cols-2 gap-2">
          <select aria-label="Kategorie" className={inputCls} value={cat} onChange={(e) => setCat(e.target.value as CatalogCategory | "")}>
            <option value="">Alle Kategorien</option>
            {Object.entries(categoryLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-xs font-bold">
            <input type="checkbox" checked={onlyRoom} onChange={(e) => setOnlyRoom(e.target.checked)} className="size-4 accent-[#cb241e]" />
            Nur passend
          </label>
        </div>
        <ul className="grid grid-cols-2 gap-3">
          {list.map((p) => (
            <li key={p.slug}>
              <button
                type="button"
                draggable
                onDragStart={(e) => e.dataTransfer.setData("application/x-axtner-product", p.slug)}
                onClick={() => addItem(p.slug)}
                className="group w-full rounded-card border border-stone-200 p-2 text-left transition-colors hover:border-ink"
              >
                <span className="block aspect-square overflow-hidden rounded-lg">
                  <ProductThumb product={p} />
                </span>
                <span className="mt-2 line-clamp-2 block text-xs font-bold">{p.name}</span>
                <span className="block text-xs text-schiefer">{formatEuro(p.price)}</span>
              </button>
            </li>
          ))}
        </ul>
        {list.length === 0 && <p className="text-sm text-schiefer">Keine Produkte gefunden.</p>}
        <p className="text-xs text-schiefer">Klicken fügt das Produkt in die Raummitte ein, alternativ in den Grundriss ziehen.</p>
      </Section>
    </>
  );
}

/* ───────── Step 4: Ansehen ───────── */
export function PanelAnsehen() {
  const plan = usePlanner((s) => s.plan)!;
  const camera = usePlanner((s) => s.camera);
  const view = usePlanner((s) => s.view);
  const { setCamera, commit, setSnapshot, setView } = usePlanner.getState();
  const [flash, setFlash] = useState(false);

  const snap = () => {
    const url = sceneCapture.current?.();
    if (!url) return;
    setSnapshot(url);
    setFlash(true);
    setTimeout(() => setFlash(false), 600);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${plan.name || "Planung"}.jpg`;
    a.click();
  };

  return (
    <>
      <Section title="Ansicht">
        {view === "2d" && (
          <SmallButton variant="primary" onClick={() => setView("3d")}>
            3D Ansicht öffnen
          </SmallButton>
        )}
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Kameramodus">
          {(
            [
              ["orbit", "Augenhöhe"],
              ["dollhouse", "Puppenhaus"],
              ["walk", "Begehen"],
            ] as const
          ).map(([k, l]) => (
            <button key={k} type="button" aria-pressed={camera === k} onClick={() => setCamera(k)} className="h-10 rounded-lg border border-stone-300 text-xs font-bold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper">
              {l}
            </button>
          ))}
        </div>
        {camera === "walk" && <p className="text-xs text-schiefer">Mit W A S D oder den Pfeiltasten gehen, mit gedrückter Maus umsehen. Umschalt = schneller.</p>}
        {camera !== "walk" && <p className="text-xs text-schiefer">Ziehen dreht die Ansicht, Mausrad zoomt. Wände vor der Kamera werden ausgeblendet.</p>}
      </Section>
      <Section title="Licht">
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Lichtstimmung">
          {(
            [
              ["tag", "Tageslicht"],
              ["abend", "Abendlicht"],
            ] as const
          ).map(([k, l]) => (
            <button key={k} type="button" aria-pressed={plan.lighting === k} onClick={() => commit((p) => ({ ...p, lighting: k }))} className="h-10 rounded-lg border border-stone-300 text-xs font-bold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper">
              {l}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Fotorealistisches Bild">
        <RealRender />
      </Section>
      <Section title="Bild speichern">
        <SmallButton onClick={snap} disabled={view !== "3d"}>
          {flash ? "✓ Gespeichert" : "Schnappschuss aufnehmen"}
        </SmallButton>
        <p className="text-xs text-schiefer">Das Bild wird heruntergeladen und in Ihr PDF übernommen.</p>
      </Section>
    </>
  );
}
