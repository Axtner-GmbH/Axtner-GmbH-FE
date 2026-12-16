import { MAX_IMAGE_CHARS } from "./schema";

/**
 * Own pictures for the wall. Everything happens in the browser: the file is checked, shrunk and kept as part of the
 * plan. It leaves the device only together with the plan (saving it or sending the enquiry).
 */
const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE = 15 * 1024 * 1024;
export const ACCEPT = TYPES.join(",");

export type PreparedImage = { ok: true; data: string; ratio: number } | { ok: false; message: string };

export async function prepareImage(file: File): Promise<PreparedImage> {
  if (!TYPES.includes(file.type)) return { ok: false, message: "Dieses Format geht nicht. Bitte wählen Sie ein Bild als JPG, PNG oder WebP." };
  if (file.size > MAX_FILE) return { ok: false, message: "Das Bild ist größer als 15 MB. Bitte wählen Sie eine kleinere Datei." };
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return { ok: false, message: "Die Datei lässt sich nicht als Bild öffnen. Bitte wählen Sie ein anderes Bild." };
  }
  try {
    const canvas = document.createElement("canvas");
    const g = canvas.getContext("2d");
    if (!g) return { ok: false, message: "Ihr Browser kann das Bild nicht verkleinern. Bitte nutzen Sie ein Motiv aus der Liste." };
    const ratio = bitmap.width / bitmap.height;
    if (ratio > 12 || ratio < 1 / 12) return { ok: false, message: "Das Bild ist zu schmal für die Wand. Bitte wählen Sie ein anderes Format." };
    for (const side of [720, 560, 420, 300, 200]) {
      const k = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * k));
      canvas.height = Math.max(1, Math.round(bitmap.height * k));
      for (const type of ["image/webp", "image/jpeg"]) {
        g.clearRect(0, 0, canvas.width, canvas.height);
        if (type === "image/jpeg") {
          // no transparency in JPEG: white paper instead of black
          g.fillStyle = "#ffffff";
          g.fillRect(0, 0, canvas.width, canvas.height);
        }
        g.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        for (const q of [0.82, 0.65]) {
          const data = canvas.toDataURL(type, q);
          if (data.startsWith(`data:${type}`) && data.length <= MAX_IMAGE_CHARS) return { ok: true, data, ratio };
        }
      }
    }
    return { ok: false, message: "Das Bild lässt sich nicht klein genug speichern. Bitte wählen Sie ein anderes." };
  } finally {
    bitmap.close();
  }
}
