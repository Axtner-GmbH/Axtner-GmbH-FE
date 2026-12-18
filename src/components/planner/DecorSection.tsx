"use client";

import { useRef, useState } from "react";
import { decalName, decalUrl, MOTIFS, motifOf, motifSvg, STICKER_COLORS, svgUrl } from "@/lib/planner/decals";
import { walls } from "@/lib/planner/geometry";
import { ACCEPT, prepareImage } from "@/lib/planner/images";
import type { Decal, Room } from "@/lib/planner/schema";
import { useFloorPlan, usePlanner } from "@/lib/planner/store";
import { MmField, Section, SmallButton } from "./Panels";

/** Catalogue section "Deko & Sticker": built-in motifs and own pictures for the walls. */
export function DecorSection({ room }: { room: Room }) {
  const selection = usePlanner((s) => s.selection);
  const { addDecal, addOwnPicture } = usePlanner.getState();
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  // a wall that was clicked before takes the picture, otherwise the widest free wall
  const wall = selection?.kind === "wall" && selection.id === room.id ? selection.wall : undefined;

  const upload = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    setMsg(null);
    const res = await prepareImage(f);
    setBusy(false);
    setMsg(res.ok ? addOwnPicture(res.data, res.ratio, room.id, wall) : res.message);
  };

  return (
    <Section title="Deko & Sticker">
      <p className="text-xs text-schiefer">{wall === undefined ? "Ein Klick hängt das Motiv an eine freie Wand. Möchten Sie eine bestimmte Wand, klicken Sie diese zuerst an." : `Das Motiv kommt an Wand ${wall + 1}.`}</p>
      <ul className="grid grid-cols-4 gap-2">
        {MOTIFS.map((m) => (
          <li key={m.id}>
            <button type="button" onClick={() => addDecal({ source: `motiv:${m.id}`, color: m.color, width: m.width, height: m.height }, room.id, wall)} className="flex w-full flex-col items-center gap-1 rounded-lg border border-stone-200 p-1.5 text-center hover:border-ink">
              <span className="grid h-14 w-full place-items-center">
                {/* eslint-disable-next-line @next/next/no-img-element -- small inline SVG */}
                <img src={svgUrl(motifSvg(m, undefined, 120))} alt="" className="max-h-14 max-w-full object-contain" />
              </span>
              <span className="text-xs font-bold leading-tight hyphens-auto">{m.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <input ref={file} type="file" accept={ACCEPT} className="sr-only" tabIndex={-1} aria-label="Eigenes Bild wählen" onChange={(e) => void upload(e.target.files?.[0]).finally(() => void (e.target.value = ""))} />
      <SmallButton onClick={() => file.current?.click()} disabled={busy}>
        {busy ? "Bild wird vorbereitet …" : "Eigenes Bild hochladen"}
      </SmallButton>
      {msg && (
        <p role="alert" className="text-xs font-bold text-red">
          {msg}
        </p>
      )}
      <p className="text-xs text-schiefer">JPG, PNG oder WebP. Das Bild wird auf Ihrem Gerät verkleinert und gehört zu Ihrer Planung: Wir erhalten es nur, wenn Sie die Planung speichern oder senden. Verwenden Sie nur Bilder, die Sie nutzen dürfen.</p>
    </Section>
  );
}

/** Position, size and tilt of the selected picture as fields: everything dragging can do, also by keyboard. */
export function DecalSection({ decal }: { decal: Decal }) {
  const plan = useFloorPlan();
  const { updateDecal, duplicateDecal, deleteSelection } = usePlanner.getState();
  const room = plan.rooms.find((r) => r.id === decal.roomId);
  if (!room) return null;
  const set = (patch: Partial<Decal>) => updateDecal(decal.id, patch);
  const k = decal.height / decal.width;
  const url = decalUrl(plan, decal, 160);
  return (
    <Section title="Gewähltes Wandbild" className="bg-stone-50">
      <div className="flex items-center gap-3">
        <span className="grid size-16 shrink-0 place-items-center rounded-lg border border-stone-200 bg-white p-1">
          {/* eslint-disable-next-line @next/next/no-img-element -- inline SVG or picture from the plan */}
          {url && <img src={url} alt="" className="max-h-13 max-w-13 object-contain" />}
        </span>
        <span className="text-sm font-bold">{decalName(decal)}</span>
      </div>
      {motifOf(decal.source)?.color && <StickerColors value={decal.color} onPick={(color) => set({ color })} />}
      <label className="block">
        <span className="text-xs font-bold">Wand</span>
        <select className="mt-1 h-11 w-full rounded-lg border border-stone-300 bg-paper px-3 text-sm" value={decal.wall} onChange={(e) => set({ wall: Number(e.target.value), offset: walls(room)[Number(e.target.value)].length / 2 })}>
          {walls(room)
            .filter((w) => w.length >= 120)
            .map((w) => (
              <option key={w.index} value={w.index}>
                Wand {w.index + 1} ({(w.length / 1000).toLocaleString("de-DE", { maximumFractionDigits: 2 })} m)
              </option>
            ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <MmField label="Abstand zur Ecke" unit="cm" value={decal.offset - decal.width / 2} min={0} onChange={(v) => set({ offset: v + decal.width / 2 })} />
        <MmField label="Höhe der Mitte" unit="cm" value={decal.y} min={0} max={room.height} onChange={(v) => set({ y: v })} />
        <MmField label="Breite" unit="cm" value={decal.width} min={80} max={5000} onChange={(v) => set({ width: v, height: Math.max(80, Math.min(4500, Math.round(v * k))) })} />
        <label className="block">
          <span className="text-xs font-bold">Neigung (Grad)</span>
          <input type="number" step={5} min={-180} max={180} className="mt-1 h-11 w-full rounded-lg border border-stone-300 bg-paper px-3 text-sm" value={Math.round(decal.rotation)} onChange={(e) => set({ rotation: Math.max(-180, Math.min(180, Number(e.target.value) || 0)) })} />
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <SmallButton onClick={() => duplicateDecal(decal.id)}>Duplizieren</SmallButton>
        <SmallButton variant="danger" onClick={deleteSelection}>
          Löschen
        </SmallButton>
      </div>
    </Section>
  );
}

export function StickerColors({ value, onPick }: { value?: string; onPick: (c: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1" role="group" aria-label="Farbe">
      {STICKER_COLORS.map((c) => (
        <button key={c.id} type="button" aria-pressed={value === c.id} aria-label={c.label} title={c.label} onClick={() => onPick(c.id)} className="group grid size-11 place-items-center">
          <span className="size-8 rounded-full border border-stone-300 outline-2 outline-offset-2 outline-transparent group-aria-pressed:outline-red" style={{ background: c.id }} />
        </button>
      ))}
    </div>
  );
}
