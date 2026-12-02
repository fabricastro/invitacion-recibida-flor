import { test } from "node:test";
import assert from "node:assert/strict";
import { MESSAGE_MAX, NAME_MAX, cleanMessage, cleanName, nameKey, validateEntry, validateRsvp } from "../src/domain.ts";

test("accepts a valid entry and normalizes whitespace", () => {
  const result = validateEntry({ name: "  Tía   Marta ", message: "  ¡Felicitaciones, Flor!  \r\n\r\n\r\n Te queremos 💜 " });
  assert.deepEqual(result, { ok: true, value: { name: "Tía Marta", message: "¡Felicitaciones, Flor!\n\nTe queremos 💜" } });
});

test("requires name and message", () => {
  const result = validateEntry({ name: "   ", message: "" });
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.errors.name);
    assert.ok(result.errors.message);
  }
});

test("rejects non-string input without throwing", () => {
  assert.equal(validateEntry({ name: 42, message: { x: 1 } }).ok, false);
});

test("enforces length limits counting emoji as one character", () => {
  assert.equal(validateEntry({ name: "a".repeat(NAME_MAX), message: "💜".repeat(MESSAGE_MAX) }).ok, true);
  assert.equal(validateEntry({ name: "a".repeat(NAME_MAX + 1), message: "hola" }).ok, false);
  assert.equal(validateEntry({ name: "Ana", message: "x".repeat(MESSAGE_MAX + 1) }).ok, false);
});

test("strips control and bidi override characters", () => {
  assert.equal(cleanName("Ana‮\u0007 Paz\n"), "Ana Paz");
  assert.equal(cleanMessage("hola\u0000 Flor"), "hola Flor");
});

test("rsvp: accepts a valid answer and builds an accent-insensitive key", () => {
  assert.deepEqual(validateRsvp({ name: "  María  Pérez ", choice: "both", guests: "3" }), {
    ok: true,
    value: { name: "María Pérez", nameKey: "maria perez", choice: "both", guests: 3 },
  });
  assert.equal(nameKey("JOSÉ Núñez"), "jose nunez");
});

test("rsvp: declining ignores the guest count", () => {
  const result = validateRsvp({ name: "Ana", choice: "none", guests: "abc" });
  assert.equal(result.ok && result.value.guests, 0);
});

test("rsvp: rejects unknown choices and out-of-range guest counts", () => {
  assert.equal(validateRsvp({ name: "Ana", choice: "maybe", guests: 1 }).ok, false);
  assert.equal(validateRsvp({ name: "Ana", choice: "act", guests: 0 }).ok, false);
  assert.equal(validateRsvp({ name: "Ana", choice: "party", guests: 11 }).ok, false);
  assert.equal(validateRsvp({ name: "", choice: "party", guests: 1 }).ok, false);
});
