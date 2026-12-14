import { revalidateTag } from "next/cache";
import { SECRET, TAG } from "@/lib/wp";

export async function POST(request: Request) {
  if (!SECRET || request.headers.get("x-hokkaido-secret") !== SECRET) {
    return new Response("Não autorizado", { status: 401 });
  }
  revalidateTag(TAG, { expire: 0 });
  return Response.json({ ok: true });
}
