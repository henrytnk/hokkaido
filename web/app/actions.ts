"use server";

import { draftMode, headers } from "next/headers";
import { redirect } from "next/navigation";
import { sendContact } from "@/lib/wp";

export type ContactState = {
  status: "idle" | "ok" | "error";
  message?: string;
  errors?: Partial<Record<"name" | "email" | "message", string>>;
  values?: Record<string, string>;
};

export async function contact(_: ContactState, form: FormData): Promise<ContactState> {
  const values = Object.fromEntries(
    ["name", "email", "phone", "subject", "message"].map((key) => [key, String(form.get(key) ?? "").trim()]),
  );
  // Hidden field: only robots fill it in.
  if (form.get("website")) return { status: "ok" };

  const errors: ContactState["errors"] = {};
  if (!values.name) errors.name = "Escreva o seu nome.";
  if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = "Escreva um e-mail válido, como nome@exemplo.com.";
  if (!values.message) errors.message = "Escreva a sua mensagem.";
  if (Object.keys(errors).length) return { status: "error", errors, values };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "";
  const res = await sendContact({ ...values, ip }).catch(() => null);
  if (res?.ok) return { status: "ok" };
  return {
    status: "error",
    values,
    message:
      res?.status === 429
        ? "Você já enviou várias mensagens. Tente de novo em uma hora ou ligue para nós."
        : "A mensagem não foi enviada. Tente de novo ou escreva direto para o nosso e-mail.",
  };
}

export async function leavePreview() {
  (await draftMode()).disable();
  redirect("/");
}
