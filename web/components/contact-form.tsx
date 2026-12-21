"use client";

import { useActionState, useEffect, useRef } from "react";
import { contact, type ContactState } from "@/app/actions";
import { solidButton } from "./link";

const input =
  "block w-full min-h-12 border-b border-muted bg-transparent py-2 outline-none transition-colors duration-300 focus:border-accent aria-invalid:border-accent";

type Props = { subjects: string[]; success: string; privacy: string };

export function ContactForm({ subjects, success, privacy }: Props) {
  const [state, action, pending] = useActionState<ContactState, FormData>(
    contact,
    { status: "idle" },
  );
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (state.status === "ok") done.current?.focus();
    if (state.errors)
      form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  if (state.status === "ok") {
    return (
      <p
        ref={done}
        tabIndex={-1}
        role="status"
        className="border-l border-accent py-2 pl-6 text-lg"
      >
        {success}
      </p>
    );
  }

  const field = (name: "name" | "email" | "phone" | "message") => {
    const error = name === "phone" ? undefined : state.errors?.[name];
    return {
      id: `contato-${name}`,
      name,
      defaultValue: state.values?.[name],
      className: input,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `contato-${name}-erro` : undefined,
    };
  };
  const error = (name: "name" | "email" | "message") =>
    state.errors?.[name] && (
      <p id={`contato-${name}-erro`} className="mt-1.5 text-sm text-accent">
        {state.errors[name]}
      </p>
    );
  const label = "block text-sm text-muted";

  return (
    <form
      ref={form}
      action={action}
      noValidate
      className="grid content-start gap-x-10 gap-y-8 sm:grid-cols-2"
    >
      <div>
        <label htmlFor="contato-name" className={label}>
          Nome
        </label>
        <input {...field("name")} autoComplete="name" required />
        {error("name")}
      </div>
      <div>
        <label htmlFor="contato-email" className={label}>
          E-mail
        </label>
        <input {...field("email")} type="email" autoComplete="email" required />
        {error("email")}
      </div>
      <div>
        <label htmlFor="contato-phone" className={label}>
          Telefone (opcional)
        </label>
        <input {...field("phone")} type="tel" autoComplete="tel" />
      </div>
      {subjects.length > 0 && (
        <div>
          <label htmlFor="contato-subject" className={label}>
            Assunto
          </label>
          <select
            id="contato-subject"
            name="subject"
            className={input}
            defaultValue={state.values?.subject}
          >
            {subjects.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      )}
      <div className="sm:col-span-2">
        <label htmlFor="contato-message" className={label}>
          Mensagem
        </label>
        <textarea {...field("message")} rows={6} required />
        {error("message")}
      </div>
      <div className="absolute -left-[999rem]" aria-hidden="true">
        <label>
          Não preencha <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="sm:col-span-2">
        {state.message && (
          <p role="alert" className="mb-4 text-accent">
            {state.message}
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          className={`${solidButton} w-full disabled:opacity-60 sm:w-auto`}
        >
          {pending ? "Enviando..." : "Enviar mensagem"}
        </button>
        {privacy && <p className="mt-4 text-sm text-muted">{privacy}</p>}
      </div>
    </form>
  );
}
