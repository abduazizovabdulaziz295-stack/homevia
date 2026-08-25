export function formatUZS(n: number): string {
  return new Intl.NumberFormat("uz-UZ").format(Math.round(n)) + " UZS";
}
