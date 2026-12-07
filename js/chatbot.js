(function () {
  "use strict";

  const isSpanish = () => document.documentElement.lang === "es";
  const copy = () => isSpanish() ? {
    label: "Abrir asistente FSTail",
    title: "Asistente FSTail",
    status: "Responde sobre nuestros servicios",
    close: "Cerrar asistente",
    placeholder: "Escribí tu consulta...",
    send: "Enviar mensaje",
    inputLabel: "Mensaje para el asistente",
    greeting: "Hola. Puedo orientarte sobre servicios, precios, auditorías públicas, accesibilidad y contacto.",
    suggestions: ["Servicios", "Precios", "Auditoría pública", "Accesibilidad", "Contacto"],
    unknown: "Puedo ayudarte con servicios, mercados, precios orientativos, auditorías públicas, accesibilidad o contacto. Para una cotización, necesito conocer tu rubro, objetivo y alcance.",
    services: "Trabajamos con landing pages, sitios completos, catálogos y tiendas ligeras, dashboards o CRM, aplicaciones de escritorio Electron y mantenimiento web.",
    pricing: "Los precios dependen del alcance. El sitio muestra precios ARS y USD separados. Las propuestas finales se acuerdan por escrito antes de comenzar.",
    audit: "Podemos realizar una auditoría pública de una página: rendimiento, mobile, HTTPS, formularios, canales de contacto, SEO visible y accesibilidad visible. No hacemos acceso a cuentas, intentos de login ni escaneo vulnerabilidades sin autorización escrita.",
    accessibility: "Incluimos navegación por teclado, skip links, contraste, formularios etiquetados y reducción de movimiento. No afirmamos certificación WCAG; una auditoría independiente puede definir el alcance real.",
    location: "Trabajamos de forma remota desde Santa Fe, Argentina, para Argentina y Estados Unidos. Los mercados pueden incluir Jacksonville, Fort Myers, Lakeland, Port St. Lucie, Myrtle Beach, Knoxville, Oklahoma City y los hubs que aparecen en la página de servicios.",
    contact: "Podés usar el formulario o escribir a fstailsolution@gmail.com.",
    privacy: "El sitio usa preferencias locales para idioma y frecuencia del popup. Los formularios pueden procesarse mediante EmailJS y el correo puede abrirse desde el proveedor que corresponda."
  } : {
    label: "Open FSTail assistant",
    title: "FSTail Assistant",
    status: "Answers about our services",
    close: "Close assistant",
    placeholder: "Type your question...",
    send: "Send message",
    inputLabel: "Message for the assistant",
    greeting: "Hello. I can help with services, pricing, public audits, accessibility and contact.",
    suggestions: ["Services", "Pricing", "Public audit", "Accessibility", "Contact"],
    unknown: "I can help with services, markets, indicative pricing, public audits, accessibility or contact. For a quote, we need your industry, goal and project scope.",
    services: "We build landing pages, complete websites, catalogs and lightweight stores, dashboards or CRMs, Electron desktop apps and website maintenance.",
    pricing: "Pricing depends on scope. The site keeps Argentina and U.S. prices separate. Final proposals are agreed in writing before work begins.",
    audit: "We can provide a public-page review of performance, mobile layout, HTTPS, forms, contact channels, visible SEO and accessibility. We do not access accounts, attempt logins or scan vulnerabilities without written authorization.",
    accessibility: "The site includes keyboard navigation, skip links, contrast, labelled forms and reduced-motion support. We do not claim WCAG certification; an independent audit defines the real conformance scope.",
    location: "We work remotely from Santa Fe, Argentina, for Argentina and the United States. Target markets include Jacksonville, Fort Myers, Lakeland, Port St. Lucie, Myrtle Beach, Knoxville, Oklahoma City and the hubs listed on the services page.",
    contact: "Use the contact form or email fstailsolution@gmail.com.",
    privacy: "The site stores language and popup frequency preferences locally. Forms may be processed by EmailJS and messages may be handled through the relevant email provider."
  };

  function normalize(text) {
    return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  function getResponse(text) {
    const t = normalize(text);
    const c = copy();
    if (/hola|hello|hi|buen|hey/.test(t)) return { text: c.greeting, suggestions: c.suggestions };
    if (/servicio|service|landing|web|sitio|catalog|tienda|dashboard|crm|desktop|electron|mantenimiento|maintenance/.test(t)) return { text: c.services, suggestions: ["Pricing", "Public audit", "Contact"] };
    if (/precio|precios|price|pricing|cost|costo|cotiz|budget/.test(t)) return { text: c.pricing, suggestions: ["Public audit", "Contact"] };
    if (/audit|auditoria|performance|seo|page speed|mobile|https/.test(t)) return { text: c.audit, suggestions: ["Accessibility", "Contact"] };
    if (/acces|a11y|wcag|visual|teclado|keyboard|contrast/.test(t)) return { text: c.accessibility, suggestions: ["Public audit", "Contact"] };
    if (/donde|location|country|pais|argentina|estados unidos|united states|usa|ciudad|city|mercado/.test(t)) return { text: c.location, suggestions: ["Services", "Contact"] };
    if (/privacy|privacidad|datos|data|emailjs|cookie|cookies|localstorage/.test(t)) return { text: c.privacy, suggestions: ["Contact"] };
    if (/contact|contacto|email|correo|hablar|llamar|whatsapp/.test(t)) return { text: c.contact, link: { label: isSpanish() ? "Abrir contacto" : "Open contact", href: window.location.pathname.includes("/pages/") ? "contact.html" : "pages/contact.html" }, suggestions: [] };
    return { text: c.unknown, suggestions: c.suggestions };
  }

  function addMessage(container, text, role) {
    const bubble = document.createElement("div");
    bubble.className = "fstail-chat-bubble fstail-chat-bubble-" + role;
    bubble.textContent = text;
    container.appendChild(bubble);
  }

  function renderResponse(container, response) {
    addMessage(container, response.text, "bot");
    if (response.link) {
      const link = document.createElement("a");
      link.className = "fstail-chat-link";
      link.href = response.link.href;
      link.textContent = response.link.label;
      container.appendChild(link);
    }
    if (response.suggestions?.length) {
      const row = document.createElement("div");
      row.className = "fstail-chat-suggestions";
      response.suggestions.forEach(label => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.addEventListener("click", () => sendMessage(container, label));
        row.appendChild(button);
      });
      container.appendChild(row);
    }
    container.scrollTop = container.scrollHeight;
  }

  function sendMessage(container, text) {
    const input = document.getElementById("fstailChatInput");
    if (input) input.value = "";
    addMessage(container, text, "user");
    container.scrollTop = container.scrollHeight;
    window.setTimeout(() => renderResponse(container, getResponse(text)), 180);
  }

  function injectStyles() {
    const style = document.createElement("style");
    style.textContent = `
#fstailChatToggle,#fstailChatWindow,#fstailChatWindow *{box-sizing:border-box}
#fstailChatToggle{position:fixed;right:1.25rem;bottom:1.25rem;width:56px;height:56px;border:0;border-radius:50%;background:#8a4b32;color:#fff;font-size:1.35rem;line-height:1;box-shadow:0 8px 24px rgba(0,0,0,.28);z-index:10000;cursor:pointer}
#fstailChatToggle:focus-visible,#fstailChatWindow button:focus-visible,#fstailChatWindow input:focus-visible,#fstailChatWindow a:focus-visible{outline:3px solid #ffd54f;outline-offset:3px}
#fstailChatWindow{position:fixed;right:1.25rem;bottom:5.5rem;width:min(370px,calc(100vw - 2.5rem));height:min(540px,calc(100vh - 8rem));background:#fff;border:1px solid #d5d0c7;border-radius:12px;box-shadow:0 18px 50px rgba(0,0,0,.24);z-index:9999;display:none;flex-direction:column;overflow:hidden}
#fstailChatWindow.open{display:flex}
.fstail-chat-header{display:flex;align-items:center;justify-content:space-between;padding:.85rem 1rem;background:#172033;color:#fff}
.fstail-chat-title{font-weight:700}.fstail-chat-status{display:block;font-size:.75rem;color:#dce3ef;margin-top:.15rem}
.fstail-chat-close{width:36px;height:36px;border:0;border-radius:6px;background:transparent;color:#fff;font-size:1.25rem;cursor:pointer}
.fstail-chat-messages{flex:1;overflow-y:auto;padding:1rem;display:flex;flex-direction:column;gap:.65rem}
.fstail-chat-bubble{max-width:88%;padding:.75rem .85rem;border-radius:10px;line-height:1.45;font-size:.9rem}
.fstail-chat-bubble-bot{align-self:flex-start;background:#f1f3f6;color:#172033}
.fstail-chat-bubble-user{align-self:flex-end;background:#172033;color:#fff}
.fstail-chat-suggestions{display:flex;flex-wrap:wrap;gap:.35rem}
.fstail-chat-suggestions button{border:1px solid #8a4b32;background:#fff;color:#172033;border-radius:999px;padding:.42rem .65rem;cursor:pointer}
.fstail-chat-link{align-self:flex-start;border-radius:6px;padding:.55rem .75rem;background:#8a4b32;color:#fff;text-decoration:none}
.fstail-chat-input{display:flex;border-top:1px solid #ddd;padding:.55rem;gap:.45rem}
.fstail-chat-input label{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.fstail-chat-input input{flex:1;min-width:0;border:1px solid #aaa;border-radius:6px;padding:.65rem}
.fstail-chat-input button{border:0;border-radius:6px;background:#172033;color:#fff;padding:.65rem .8rem;cursor:pointer}
@media(max-width:480px){#fstailChatWindow{right:1rem;bottom:4.9rem;width:calc(100vw - 2rem);height:min(520px,calc(100vh - 7rem)}#fstailChatToggle{right:1rem;bottom:1rem}}
@media(prefers-reduced-motion:reduce){#fstailChatWindow,#fstailChatToggle,.fstail-chat-bubble{transition:none}}
`;
    document.head.appendChild(style);
  }

  function init() {
    injectStyles();
    const c = copy();
    const toggle = document.createElement("button");
    toggle.id = "fstailChatToggle";
    toggle.type = "button";
    toggle.setAttribute("aria-label", c.label);
    toggle.setAttribute("aria-controls", "fstailChatWindow");
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "💬";

    const windowEl = document.createElement("section");
    windowEl.id = "fstailChatWindow";
    windowEl.setAttribute("role", "dialog");
    windowEl.setAttribute("aria-modal", "false");
    windowEl.setAttribute("aria-labelledby", "fstailChatTitle");
    windowEl.innerHTML = `
      <header class="fstail-chat-header">
        <div><span class="fstail-chat-title" id="fstailChatTitle">${c.title}</span><small class="fstail-chat-status">${c.status}</small></div>
        <button type="button" class="fstail-chat-close" aria-label="${c.close}">×</button>
      </header>
      <div class="fstail-chat-messages" id="fstailChatMessages" aria-live="polite"></div>
      <form class="fstail-chat-input">
        <label for="fstailChatInput">${c.inputLabel}</label>
        <input id="fstailChatInput" type="text" maxlength="300" autocomplete="off" placeholder="${c.placeholder}">
        <button type="submit" aria-label="${c.send}">→</button>
      </form>`;
    document.body.append(toggle, windowEl);

    const messages = windowEl.querySelector("#fstailChatMessages");
    const input = windowEl.querySelector("#fstailChatInput");
    const close = windowEl.querySelector(".fstail-chat-close");
    const form = windowEl.querySelector("form");

    function open() {
      windowEl.classList.add("open");
      toggle.setAttribute("aria-expanded", "true");
      if (!messages.dataset.greeted) {
        messages.dataset.greeted = "true";
        renderResponse(messages, { text: c.greeting, suggestions: c.suggestions });
      }
      input.focus();
    }
    function closeChat() {
      windowEl.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    }

    toggle.addEventListener("click", () => windowEl.classList.contains("open") ? closeChat() : open());
    close.addEventListener("click", closeChat);
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && windowEl.classList.contains("open")) closeChat();
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      const text = input.value.trim();
      if (text) sendMessage(messages, text);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
