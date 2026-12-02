import { generatePassword, passwordProblem, MIN_PASSWORD_LENGTH } from "./passwords";
import { decodeTokenPayload } from "../hooks/useAuth";
import { webcrypto } from "crypto";

// The jsdom test environment has no window.crypto; browsers do.
if (!window.crypto) {
  Object.defineProperty(window, "crypto", { value: webcrypto });
}

test("generated passwords are long enough, avoid look-alikes and differ", () => {
  const a = generatePassword();
  expect(a).toHaveLength(12);
  expect(passwordProblem(a)).toBeNull();
  expect(a).not.toMatch(/[0O1lI]/);
  expect(generatePassword()).not.toBe(a);
});

test("passwordProblem enforces the minimum length", () => {
  expect(passwordProblem("x".repeat(MIN_PASSWORD_LENGTH - 1))).toMatch(/co najmniej/);
  expect(passwordProblem("x".repeat(MIN_PASSWORD_LENGTH))).toBeNull();
});

test("decodeTokenPayload reads a base64url JWT payload and rejects junk", () => {
  const payload = { sub: "u1", role: "admin", name: "Zoś?ą>" };
  const b64url = btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  expect(decodeTokenPayload(`h.${b64url}.s`)).toMatchObject({ sub: "u1", role: "admin" });
  expect(decodeTokenPayload("not-a-token")).toBeNull();
});
