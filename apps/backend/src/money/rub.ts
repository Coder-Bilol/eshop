/** Medusa stores RUB in rubles. Store API money DTOs carry integer kopecks. */
export function rubToKopecks(value: unknown): number {
  // Medusa BigNumber exposes its exact decimal via .raw.value; raw DTOs expose .value.
  if (value && typeof value === "object" && "raw" in value) value = value.raw;
  if (value && typeof value === "object" && "value" in value) value = value.value;
  if (typeof value !== "number" && typeof value !== "string") {
    throw new RangeError("Expected a non-negative RUB decimal.");
  }
  const decimal = /^(\d+)(?:\.(\d{1,2})0*)?$/.exec(String(value));
  if (!decimal) throw new RangeError("Expected a RUB amount accurate to one kopeck.");
  const kopecks = Number(decimal[1] + (decimal[2] ?? "").padEnd(2, "0"));
  if (!Number.isSafeInteger(kopecks)) throw new RangeError("RUB amount exceeds the safe integer range.");
  return kopecks;
}

export function kopecksToRub(kopecks: number): number {
  if (!Number.isSafeInteger(kopecks) || kopecks < 0) throw new RangeError("Expected non-negative integer kopecks.");
  const rubles = kopecks / 100;
  if (rubToKopecks(rubles) !== kopecks) throw new RangeError("RUB amount cannot be represented exactly.");
  return rubles;
}
