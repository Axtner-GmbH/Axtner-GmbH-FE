/**
 * The photo groups give every accessory the group's name ("Duschablage Gessi Gessi316"), although the product data says
 * what it really is ("GESSI316 Badetuchhalter"). The name follows the product data; everything else stays untouched.
 * Used for the local catalogue and for Frappe (a name changed in Desk no longer starts with the group label and is kept).
 */
const GRUPPEN = ["Duschablage", "Haltegriff Dusche", "Waschtisch-Accessoire", "WC-Accessoire", "Stützklappgriff WC"];
const ARTEN: [RegExp, string][] = [
  [/badetuchhalter/i, "Badetuchhalter"],
  [/handtuchhalter/i, "Handtuchhalter"],
  [/duschhocker/i, "Duschhocker"],
  [/b(ü|ue)rsten(garnitur|halter)/i, "WC-Bürstengarnitur"],
  [/montageplatte/i, "Zubehör"],
];

export function genauerName(name: string, description: string) {
  const gruppe = GRUPPEN.find((g) => name.startsWith(`${g} `));
  const art = gruppe && ARTEN.find(([re]) => re.test(description))?.[1];
  return gruppe && art ? art + name.slice(gruppe.length) : name;
}
