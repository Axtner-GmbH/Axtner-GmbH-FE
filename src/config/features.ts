/**
 * Feature flags for homepage sections that need real material from Axtner.
 * Off = the section is not rendered at all (no empty shells, no links to missing pages).
 */
export const features = {
  /** Vorher/Nachher slider: needs real projects (town, scope, duration, photos with consent). */
  vorherNachher: false,
  /** Certifications and memberships in the story section: only real ones. */
  zertifizierungen: false,
} as const;
