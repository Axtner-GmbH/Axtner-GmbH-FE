/**
 * Consent constants shared by the client store and server-rendered pages (Datenschutzerklärung).
 * Bump CONSENT_VERSION when categories or services change: visitors are asked again.
 */
export const CONSENT_VERSION = 3;
export const CONSENT_COOKIE = "axtner_consent";
/** Lifetime of the consent cookie in days (named in the Datenschutzerklärung, section 5). */
export const CONSENT_MAX_AGE_DAYS = 180;
