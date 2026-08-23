import { ApiEnvelope } from "@/types";
import { API_URL } from "./api";

/** Plain server-side fetch for public, non-authenticated GET endpoints (used in Server Components for SEO). */
export async function serverGet<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const json: ApiEnvelope<T> = await res.json();
    return json.data;
  } catch {
    return null;
  }
}
