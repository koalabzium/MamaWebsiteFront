// Comparators for {name} lists (categories, places, readers).

// Plain code-point order, which puts e.g. "Ź…" after "Z…".
export const byName = (a, b) => (a.name > b.name ? 1 : b.name > a.name ? -1 : 0);

// Polish alphabetical order, tolerating a missing name.
export const byPolishName = (a, b) => (a.name || "").localeCompare(b.name || "", "pl");
