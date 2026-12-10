/**
 * Home › Badstile: what makes each style, shown as short labels on the photo, and further views of the same style.
 * The labels describe the style in general (they repeat the style texts of the Badinspiration page), not an Axtner project.
 * `views` are extra photos requested in .ai/image-requests.md; the homepage shows only those that already exist in /public/images.
 */
export const stilDetails: Record<string, { merkmale: string[]; views: { name: string; alt: string }[] }> = {
  Familienbad: {
    merkmale: ["Doppelwaschtisch", "Viel Stauraum", "Robuste Oberflächen", "Wanne und Dusche"],
    views: [
      { name: "stil-familienbad-raum", alt: "Familienbad in der Gesamtansicht mit Doppelwaschtisch, Wanne und Dusche" },
      { name: "stil-familienbad-detail", alt: "Waschtischunterschrank mit Auszügen und Handtüchern im Familienbad" },
    ],
  },
  "Barrierefreies Bad": {
    merkmale: ["Bodengleiche Dusche", "Viel Bewegungsfläche", "Haltegriffe", "Unterfahrbarer Waschtisch"],
    views: [
      { name: "stil-barrierefrei-raum", alt: "Barrierefreies Bad in der Gesamtansicht mit bodengleicher Dusche und freier Bewegungsfläche" },
      { name: "stil-barrierefrei-detail", alt: "Haltegriff und Klappsitz in einer bodengleichen Dusche" },
    ],
  },
  Duschbad: {
    merkmale: ["Kompakter Grundriss", "Glaswand statt Kabine", "Bodengleiche Dusche", "Für kleine Räume"],
    views: [
      { name: "stil-duschbad-raum", alt: "Kleines Duschbad in der Gesamtansicht mit Glaswand, Waschtisch und WC" },
      { name: "stil-duschbad-detail", alt: "Regenbrause und Ablaufrinne einer bodengleichen Dusche" },
    ],
  },
  Luxusbad: {
    merkmale: ["Freistehende Wanne", "Regendusche", "Naturstein", "Indirektes Licht"],
    views: [
      { name: "stil-luxusbad-raum", alt: "Großes Luxusbad in der Gesamtansicht mit freistehender Wanne und Regendusche" },
      { name: "stil-luxusbad-detail", alt: "Freistehende Wanne mit Standarmatur vor einer Natursteinwand" },
    ],
  },
};
