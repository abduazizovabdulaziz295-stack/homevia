import slugify from "slugify";
import { nanoid } from "nanoid";

export function toSlug(value: string): string {
  return slugify(value, { lower: true, strict: true, trim: true });
}

export async function uniqueSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>
): Promise<string> {
  const root = toSlug(base) || nanoid(6);
  let candidate = root;
  let attempt = 0;
  while (await exists(candidate)) {
    attempt += 1;
    candidate = `${root}-${nanoid(4)}`;
    if (attempt > 5) break;
  }
  return candidate;
}
