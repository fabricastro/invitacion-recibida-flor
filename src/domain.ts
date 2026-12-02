// Guestbook rules. Pure functions: no I/O, safe to unit test.

export const NAME_MAX = 60;
export const MESSAGE_MAX = 600;

export interface GuestbookEntry {
  name: string;
  message: string;
}

export type FieldErrors = Partial<Record<keyof GuestbookEntry, string>>;

export type ValidationResult = { ok: true; value: GuestbookEntry } | { ok: false; errors: FieldErrors };

// C0/C1 control characters except tab and newline, plus bidi overrides that can garble the layout.
const UNSAFE_CHARS = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F‪-‮⁦-⁩]/g;

/** Collapses runs of spaces/tabs into one space and trims. Removes newlines. */
export function cleanName(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.replace(UNSAFE_CHARS, "").replace(/\s+/g, " ").trim();
}

/** Keeps line breaks (max two in a row), trims each line's trailing spaces and the whole text. */
export function cleanMessage(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(UNSAFE_CHARS, "")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Counts user-perceived characters so emoji count as one. */
export function visibleLength(text: string): number {
  return [...text].length;
}

export function validateEntry(input: Record<string, unknown>): ValidationResult {
  const name = cleanName(input.name);
  const message = cleanMessage(input.message);
  const errors: FieldErrors = {};

  if (!name) errors.name = "Escribí tu nombre.";
  else if (visibleLength(name) > NAME_MAX) errors.name = `El nombre puede tener hasta ${NAME_MAX} caracteres.`;

  if (!message) errors.message = "Escribí un mensaje para Flor.";
  else if (visibleLength(message) > MESSAGE_MAX)
    errors.message = `El mensaje puede tener hasta ${MESSAGE_MAX} caracteres.`;

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, value: { name, message } };
}

// RSVP rules.

export const RSVP_CHOICES = ["both", "act", "party", "none"] as const;
export type RsvpChoice = (typeof RSVP_CHOICES)[number];
export const GUESTS_MAX = 10;

export interface Rsvp {
  name: string;
  nameKey: string;
  choice: RsvpChoice;
  guests: number;
}

export type RsvpResult = { ok: true; value: Rsvp } | { ok: false; errors: Partial<Record<"name" | "choice" | "guests", string>> };

/** Case- and accent-insensitive key so "María Pérez" and "maria perez" are the same guest. */
export function nameKey(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function validateRsvp(input: Record<string, unknown>): RsvpResult {
  const name = cleanName(input.name);
  const choice = input.choice;
  const errors: Partial<Record<"name" | "choice" | "guests", string>> = {};

  if (!name) errors.name = "Escribí tu nombre.";
  else if (visibleLength(name) > NAME_MAX) errors.name = `El nombre puede tener hasta ${NAME_MAX} caracteres.`;

  const validChoice = typeof choice === "string" && (RSVP_CHOICES as readonly string[]).includes(choice);
  if (!validChoice) errors.choice = "Elegí una opción.";

  let guests = 0;
  if (choice !== "none") {
    guests = Number(input.guests);
    if (!Number.isInteger(guests) || guests < 1 || guests > GUESTS_MAX) {
      errors.guests = `Indicá cuántos van, de 1 a ${GUESTS_MAX}.`;
    }
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { name, nameKey: nameKey(name), choice: choice as RsvpChoice, guests } };
}
