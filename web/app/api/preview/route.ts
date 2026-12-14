import { createHmac, timingSafeEqual } from "node:crypto";
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { SECRET } from "@/lib/wp";

/** WordPress "Visualizar" opens this with a signed link that lasts one hour. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const id = params.get("id") ?? "";
  const expires = params.get("exp") ?? "";
  const given = Buffer.from(params.get("sig") ?? "", "hex");
  const expected = createHmac("sha256", SECRET).update(`${id}|${expires}`).digest();

  const valid =
    SECRET !== "" &&
    /^\d+$/.test(id) &&
    Number(expires) * 1000 > Date.now() &&
    given.length === expected.length &&
    timingSafeEqual(given, expected);
  if (!valid) return new Response("Link de prévia inválido ou vencido.", { status: 401 });

  (await draftMode()).enable();
  redirect(`/previa/${id}`);
}
