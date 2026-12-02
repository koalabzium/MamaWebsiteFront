// Must match MIN_PASSWORD_LENGTH in the API (functions/utils/passwords.js).
export const MIN_PASSWORD_LENGTH = 8;

// No look-alike characters (0/O, 1/l/I), since these passwords may be read
// off a screen and typed in by hand.
const ALPHABET = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const generatePassword = (length = 12) => {
  const values = new Uint32Array(length);
  window.crypto.getRandomValues(values);
  return Array.from(values, (v) => ALPHABET[v % ALPHABET.length]).join("");
};

// Polish message for the user, or null if the password is acceptable.
export const passwordProblem = (password) =>
  password.length < MIN_PASSWORD_LENGTH
    ? `Hasło musi mieć co najmniej ${MIN_PASSWORD_LENGTH} znaków.`
    : null;

// The API answers errors as {message}; fall back to a generic text.
export const apiErrorMessage = (error, fallback = "Coś poszło nie tak. Spróbuj ponownie.") =>
  (error && error.response && error.response.data && error.response.data.message) || fallback;
