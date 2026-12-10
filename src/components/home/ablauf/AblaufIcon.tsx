import type { AblaufIcon as IconName } from "@/content/home/ablauf";

/** Own line icons for the six steps (24 px grid, drawn like the blueprint lines around them). */
const PATHS: Record<IconName, string> = {
  // telephone handset
  anruf: "M7 3.5h2.6l1.4 4-1.9 1.4a10.5 10.5 0 0 0 6 6l1.4-1.9 4 1.4V17a3 3 0 0 1-3.2 3A14.6 14.6 0 0 1 4 6.7 3 3 0 0 1 7 3.5z",
  // conversation
  beratung: "M4 5h16v10.5h-8L7.5 19.5v-4H4zM8 9h8M8 12h5",
  // a room as a 3D box
  planung: "M12 3.5l7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7zM4.5 7.7L12 12l7.5-4.3M12 12v8.5",
  // written offer
  angebot: "M7 3.5h7l4 4v13H7zM14 3.5v4h4M9.5 12h6M9.5 15h6M9.5 18h3.5",
  // wrench
  umsetzung: "M15 3.8a4.6 4.6 0 0 0-4.5 6.3L4 16.6 7.4 20l6.5-6.5A4.6 4.6 0 0 0 20.2 9l-2.9 2.9-2.7-.5-.5-2.7L17 5.8a4.6 4.6 0 0 0-2-2z",
  // key
  uebergabe: "M11.5 8a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0zM10.4 10.6L19.5 19.7M15 15.2l2.2-2.2M17.6 17.8l1.7-1.7",
};

export function AblaufIcon({ name }: { name: IconName }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[name]} />
    </svg>
  );
}
