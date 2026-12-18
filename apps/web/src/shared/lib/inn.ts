const WEIGHTS = [2, 4, 10, 3, 5, 9, 4, 6, 8];

/** Checks a 10-digit legal entity INN against its control digit. Same rule as the API. */
export function isValidInn(inn: string) {
  if (!/^\d{10}$/.test(inn)) return false;
  const sum = WEIGHTS.reduce((acc, w, i) => acc + w * Number(inn[i]), 0);
  return (sum % 11) % 10 === Number(inn[9]);
}
