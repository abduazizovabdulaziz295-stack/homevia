export type RangeKey = "today" | "7d" | "30d" | "3m" | "1y";

export function resolveRange(range: RangeKey | undefined): { start: Date; end: Date } {
  const end = new Date();
  const start = new Date();

  switch (range) {
    case "today":
      start.setHours(0, 0, 0, 0);
      break;
    case "7d":
      start.setDate(start.getDate() - 7);
      break;
    case "3m":
      start.setMonth(start.getMonth() - 3);
      break;
    case "1y":
      start.setFullYear(start.getFullYear() - 1);
      break;
    case "30d":
    default:
      start.setDate(start.getDate() - 30);
  }

  return { start, end };
}
