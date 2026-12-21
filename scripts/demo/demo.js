// Static copy on Netlify: there is no server to send the contact form,
// so it points people to WhatsApp instead.
window.addEventListener(
  "submit",
  (e) => {
    const form = e.target;
    if (!(form instanceof HTMLFormElement)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (form.querySelector(".demo-note")) return;
    const wa = document.querySelector('a[href*="wa.me"]');
    const note = document.createElement("p");
    note.className = "demo-note";
    note.setAttribute("role", "status");
    note.style.cssText = "margin-top:1.5rem;padding:1rem 1.25rem;border-left:2px solid #c8202f;background:rgb(200 32 47 / 0.06)";
    note.innerHTML =
      "O envio de mensagens por este formulário ainda não está ativo. " +
      (wa ? `Fale conosco pelo <a href="${wa.href}" target="_blank" rel="noopener" style="text-decoration:underline">WhatsApp</a>.` : "");
    form.append(note);
  },
  true,
);
