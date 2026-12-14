"use client";

import { solidButton } from "@/components/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="wrap py-28 md:py-48">
      <h1 className="text-display">A página não abriu</h1>
      <p className="mt-6 text-lg text-muted">O conteúdo não carregou agora. Tente de novo em alguns instantes.</p>
      <button type="button" onClick={reset} className={`${solidButton} mt-10`}>
        Tentar de novo
      </button>
    </div>
  );
}
