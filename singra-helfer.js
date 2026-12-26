// The Singra chat on a website: one file, no dependencies, no cookie. Source: nous/src/site_widget in the Singra repository.
// <script src="/singra-helfer.js" data-lang="de" defer></script>; the page may call window.singraHelfer.set({lang, bottom, lesson, hidden}).
(() => {
  "use strict";
  if (window.singraHelfer) return;
  const me = document.currentScript, D = (me && me.dataset) || {};
  const API = D.api || "https://nous.tfvtech.art/yardim/v1/", KEEP = "singra-helfer", role = D.role === "teacher" ? "teacher" : "helper";
  const T = {
    de: { open: "Fragen? Singra hilft", teach: "Frag deinen Lehrer", hi: "Hallo, ich bin Singra, eine KI. Was möchtest du wissen?", hiSie: "Hallo, ich bin Singra, eine KI. Was möchten Sie wissen?", hiTeach: "Hallo, ich bin Singra, dein KI-Lehrer für Deutsch. Frag mich etwas zur Lektion oder schreib mir einen Satz auf Deutsch.", note: "Antworten kommen von einer KI und können falsch sein. Der Chat wird gespeichert und nach 90 Tagen gelöscht; Fures Tech kann ihn lesen. Bitte keine vertraulichen Daten.", mic: "Sprechen", micNote: "Beim Sprechen wandelt der Anbieter des Browsers die Stimme in Text um.", stop: "Aufnahme beenden", sound: "Antworten vorlesen", write: "Nachricht", send: "Senden", close: "Schließen", del: "Chat löschen", sure: "Wirklich löschen?", think: "Singra schreibt…", team: "Fures Tech", you: "Du", off: "Singra ist gerade nicht erreichbar. Bitte später noch einmal versuchen.", many: "Das waren viele Nachrichten. Bitte in ein paar Minuten weiterschreiben.", again: "Noch einmal", mail: "Oder per E-Mail:", noMic: "Das Mikrofon ist nicht freigegeben." },
    tr: { open: "Sorun mu var? Singra yardım etsin", teach: "Öğretmenine sor", hi: "Merhaba, ben Singra, bir yapay zekâyım. Neyi merak ediyorsun?", hiTeach: "Merhaba, ben Singra, yapay zekâ Almanca öğretmenin. Dersle ilgili bir şey sor ya da bana Almanca bir cümle yaz.", note: "Cevapları yapay zekâ yazar, yanlış olabilir. Sohbet kaydedilir, 90 gün sonra silinir; Fures Tech okuyabilir. Lütfen gizli bilgi yazma.", mic: "Konuş", micNote: "Konuşurken sesini yazıya tarayıcının sağlayıcısı çevirir.", stop: "Kaydı bitir", sound: "Cevapları seslendir", write: "Mesaj", send: "Gönder", close: "Kapat", del: "Sohbeti sil", sure: "Gerçekten silinsin mi?", think: "Singra yazıyor…", team: "Fures Tech", you: "Sen", off: "Singra'ya şu an ulaşılamıyor. Lütfen sonra yeniden dene.", many: "Çok mesaj oldu. Birkaç dakika sonra devam edebilirsin.", again: "Yeniden dene", mail: "Ya da e-posta:", noMic: "Mikrofona izin verilmedi." },
    en: { open: "Questions? Ask Singra", teach: "Ask your teacher", hi: "Hello, I am Singra, an AI. What would you like to know?", hiTeach: "Hello, I am Singra, your AI teacher for German. Ask me about the lesson or write me a sentence in German.", note: "An AI answers and can be wrong. The chat is stored and deleted after 90 days; Fures Tech can read it. Please share nothing confidential.", mic: "Speak", micNote: "While you speak, your browser's provider turns the voice into text.", stop: "Stop recording", sound: "Read answers aloud", write: "Message", send: "Send", close: "Close", del: "Delete chat", sure: "Really delete?", think: "Singra is writing…", team: "Fures Tech", you: "You", off: "Singra cannot be reached right now. Please try again later.", many: "That was a lot of messages. Please continue in a few minutes.", again: "Try again", mail: "Or by e-mail:", noMic: "The microphone is not allowed." },
    es: { open: "¿Preguntas? Singra te ayuda", teach: "Pregunta a tu profe", hi: "Hola, soy Singra, una IA. ¿Qué quieres saber?", hiTeach: "Hola, soy Singra, tu profe de alemán con IA. Pregúntame algo de la lección o escríbeme una frase en alemán.", note: "Responde una IA y puede equivocarse. El chat se guarda y se borra tras 90 días; Fures Tech puede leerlo. No escribas datos confidenciales.", mic: "Hablar", micNote: "Al hablar, el proveedor del navegador convierte la voz en texto.", stop: "Terminar grabación", sound: "Leer respuestas en voz alta", write: "Mensaje", send: "Enviar", close: "Cerrar", del: "Borrar chat", sure: "¿Borrar de verdad?", think: "Singra está escribiendo…", team: "Fures Tech", you: "Tú", off: "Ahora no se puede contactar con Singra. Inténtalo más tarde.", many: "Han sido muchos mensajes. Continúa en unos minutos.", again: "Reintentar", mail: "O por correo:", noMic: "El micrófono no está permitido." },
    ru: { open: "Есть вопросы? Спросите Singra", teach: "Спроси учителя", hi: "Здравствуйте, я Singra, искусственный интеллект. Что вы хотите узнать?", hiTeach: "Привет, я Singra, твой ИИ-учитель немецкого. Спроси об уроке или напиши мне предложение по-немецки.", note: "Отвечает ИИ, возможны ошибки. Чат сохраняется и удаляется через 90 дней; Fures Tech может его читать. Не пишите конфиденциальные данные.", mic: "Говорить", micNote: "Когда вы говорите, голос в текст переводит поставщик браузера.", stop: "Остановить запись", sound: "Читать ответы вслух", write: "Сообщение", send: "Отправить", close: "Закрыть", del: "Удалить чат", sure: "Точно удалить?", think: "Singra пишет…", team: "Fures Tech", you: "Вы", off: "Singra сейчас недоступна. Попробуйте позже.", many: "Слишком много сообщений. Продолжите через несколько минут.", again: "Повторить", mail: "Или по почте:", noMic: "Микрофон не разрешён." },
  };
  const VOICE = { de: "de-AT", tr: "tr-TR", en: "en-GB", es: "es-ES", ru: "ru-RU" };
  const S = { lang: T[D.lang] ? D.lang : "de", bottom: D.bottom || "", lesson: null, hidden: false, open: false, sound: false, busy: false, chat: null, after: 0, spoke: false, rec: null, lost: "", poll: 0, seen: new Set() };
  try { S.chat = JSON.parse(localStorage.getItem(KEEP) || "null"); } catch { /* private window */ }
  const t = (k) => (k === "hi" && role === "teacher" ? T[S.lang].hiTeach : k === "hi" && D.sie ? T[S.lang].hiSie || T[S.lang].hi : T[S.lang][k]);
  const host = document.createElement("singra-helfer"), root = host.attachShadow({ mode: "open" });
  const svg = (d) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  // The logo is nous/brand/singra-logo-white.svg, unchanged but for taking the colour of the text around it.
  const rings = '<svg viewBox="-60 -60 120 120" width="26" height="26" fill="currentColor" aria-hidden="true"><path  d="M38.754 45.805A60 60 0 1 1 49.605 33.754A9.5 9.5 0 0 0 49.565 33.62A50.27 50.27 0 1 0 38.617 45.779A9.5 9.5 0 0 0 38.754 45.805Z"/><path  d="M38.306 45.711A37.2 37.2 0 1 1 49.464 33.319A9.5 9.5 0 0 0 49.378 33.082A31.168 31.168 0 1 0 38.062 45.649A9.5 9.5 0 0 0 38.306 45.711Z"/><path  d="M37.491 45.478A23.064 23.064 0 1 1 49.148 32.532A9.5 9.5 0 0 0 48.929 32.084A19.324 19.324 0 1 0 37.022 45.308A9.5 9.5 0 0 0 37.491 45.478Z"/><path  d="M35.854 44.753A14.3 14.3 0 1 1 48.256 30.98A9.5 9.5 0 0 0 47.479 30.02A11.981 11.981 0 1 0 34.819 44.081A9.5 9.5 0 0 0 35.854 44.753Z"/><path  d="M32.033 40.772A8.866 8.866 0 0 1 43.897 27.595A9.5 9.5 0 0 0 32.033 40.772Z"/><circle cx="40.501" cy="36.468" r="5.5" /></svg>';
  root.innerHTML = `<style>
:host{all:initial;--a:var(--singra-accent,#5b3fa8);--ai:var(--singra-accent-ink,#fff);--b:var(--singra-paper,#fff);--i:var(--singra-ink,#1b1733);--s:var(--singra-soft,#575070);--w:var(--singra-wash,#f0ecf7);--l:var(--singra-line,#ddd7ea);font:400 16px/1.5 var(--singra-font,system-ui,sans-serif);color:var(--i)}
:host([hidden]){display:none}*{box-sizing:border-box;font:inherit}[hidden]{display:none!important}
button{cursor:pointer;border:0;background:none;color:inherit;border-radius:12px}button:focus-visible,textarea:focus-visible,a:focus-visible{outline:2px solid var(--a);outline-offset:2px}button:disabled{opacity:.45;cursor:default}
.go{position:fixed;z-index:2147483000;right:max(16px,env(safe-area-inset-right));bottom:calc(var(--up,16px) + env(safe-area-inset-bottom));display:flex;align-items:center;gap:10px;min-height:52px;padding:0 20px 0 16px;border-radius:26px;background:var(--a);color:var(--ai);font-weight:600;box-shadow:0 6px 24px rgb(0 0 0/.22)}
.box{position:fixed;z-index:2147483001;right:max(16px,env(safe-area-inset-right));bottom:calc(var(--up,16px) + env(safe-area-inset-bottom));width:min(400px,calc(100vw - 32px));height:min(620px,calc(100dvh - 48px - var(--up,16px)));display:flex;flex-direction:column;background:var(--b);border:1px solid var(--l);border-radius:22px;box-shadow:0 18px 60px rgb(0 0 0/.28);overflow:hidden}
header{display:flex;align-items:center;gap:4px;padding:10px 8px 10px 16px;border-bottom:1px solid var(--l)}h2{flex:1;margin:0;display:flex;gap:9px;align-items:center;font-size:17px;font-weight:600}
.ic{display:grid;place-items:center;width:44px;height:44px;color:var(--s)}.ic:hover{background:var(--w)}.ic[aria-pressed=true],.ic.on{color:var(--ai);background:var(--a)}
.log{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:16px;display:flex;flex-direction:column;gap:10px}
.m{max-width:88%;padding:10px 14px;border-radius:18px;background:var(--w);white-space:pre-wrap;overflow-wrap:anywhere;align-self:flex-start}.m.visitor{align-self:flex-end;background:var(--a);color:var(--ai)}.m b{display:block;font-size:13px;font-weight:600;color:var(--s)}.m a{color:inherit}
.small{margin:0;font-size:13px;line-height:1.45;color:var(--s)}.small button,.small a{color:var(--i);text-decoration:underline;padding:4px 2px}
form{display:flex;align-items:flex-end;gap:4px;padding:8px;border-top:1px solid var(--l)}textarea{flex:1;min-height:44px;max-height:132px;resize:none;border:0;border-radius:14px;padding:10px 12px;background:var(--w);color:var(--i)}textarea::placeholder{color:var(--s)}
.send{color:var(--ai);background:var(--a)}.send:hover{background:var(--a)}
@media(max-width:520px){.go .t{display:none}.go{padding:0;width:52px;justify-content:center}.box{inset:auto 0 0 0;width:100%;height:min(88dvh,720px);border-radius:22px 22px 0 0;padding-bottom:env(safe-area-inset-bottom)}}
@media(prefers-reduced-motion:no-preference){.box{animation:in .22s ease-out}@keyframes in{from{opacity:0;transform:translateY(12px)}}}@media print{:host{display:none}}
</style><button class="go" type="button" aria-haspopup="dialog">${rings}<span class="t"></span></button>
<section class="box" role="dialog" aria-labelledby="n" hidden><header><h2 id="n">${rings}Singra</h2><button class="ic sound" type="button" aria-pressed="false">${svg('<path d="M4 10v4h4l5 4V6l-5 4zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>')}</button><button class="ic del" type="button">${svg('<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/>')}</button><button class="ic close" type="button">${svg('<path d="M6 6l12 12M18 6L6 18"/>')}</button></header>
<div class="log" tabindex="0"><p class="small note"></p><div class="m hi"></div><div class="list" role="log" aria-live="polite" style="display:contents"></div><p class="small state" role="status"></p></div>
<form><textarea rows="1" maxlength="1500"></textarea><button class="ic mic" type="button">${svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>')}</button><button class="ic send" type="submit">${svg('<path d="M12 19V5M6 11l6-6 6 6"/>')}</button></form></section>`;
  const $ = (q) => root.querySelector(q), go = $(".go"), box = $(".box"), field = $("textarea"), list = $(".list"), state = $(".state"), log = $(".log");
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const name = (el, text) => { el.setAttribute("aria-label", text); el.title = text; };
  function words() {
    host.lang = S.lang; $(".go .t").textContent = t(role === "teacher" ? "teach" : "open"); name(go, t(role === "teacher" ? "teach" : "open"));
    $(".note").textContent = t("note") + (Rec ? " " + t("micNote") : ""); $(".hi").textContent = t("hi"); field.placeholder = t("write"); field.setAttribute("aria-label", t("write"));
    name($(".sound"), t("sound")); name($(".del"), t("del")); name($(".close"), t("close")); name($(".send"), t("send")); name($(".mic"), t(S.rec ? "stop" : "mic"));
    $(".mic").hidden = !Rec; $(".sound").hidden = !("speechSynthesis" in window); $(".del").hidden = !S.chat;
  }
  function remember() { try { S.chat ? localStorage.setItem(KEEP, JSON.stringify(S.chat)) : localStorage.removeItem(KEEP); } catch { /* private window */ } }
  async function call(action, body) {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000);
    try {
      const r = await fetch(API + action, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "omit", referrerPolicy: "no-referrer", body: JSON.stringify(body || {}), signal: stop.signal });
      const v = await r.json().catch(() => ({ error: "off" }));
      if (!r.ok) throw Error(v.error || "off");
      return v;
    } finally { clearTimeout(timer); }
  }
  // Text only: links are built as elements, nothing from an answer is ever read as HTML.
  function bubble(m) {
    const el = document.createElement("div"); el.className = "m " + m.who;
    if (m.who === "team") { const b = document.createElement("b"); b.textContent = t("team"); el.append(b); }
    m.text.split(/(https:\/\/[^\s)]+)/).forEach((part, i) => {
      if (i % 2) { const a = document.createElement("a"); a.href = part.replace(/[.,;:!?]+$/, ""); a.textContent = a.href.replace(/^https:\/\//, ""); a.rel = "noopener"; el.append(a, part.slice(part.replace(/[.,;:!?]+$/, "").length)); } else el.append(part);
    });
    list.append(el);
  }
  function say(text) {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    // The teacher mixes languages: a piece that looks German is read by a German voice.
    const parts = role === "teacher" && S.lang !== "de" ? text.match(/[^.!?:()\n"“”„]+[.!?:]?/g) || [text] : [text];
    for (const p of parts) {
      if (!/\p{L}/u.test(p)) continue;
      const german = /[äß]|\b(der|die|das|ist|ich|und|ein|eine|nicht|sie|wir|bitte|den|dem|haben|sind)\b/i.test(p) && !/[ığşç¿¡]/i.test(p);
      const u = new SpeechSynthesisUtterance(p.trim()); u.lang = german ? VOICE.de : VOICE[S.lang]; u.rate = role === "teacher" ? 0.92 : 1; speechSynthesis.speak(u);
    }
  }
  function show(v, quiet) {
    for (const m of v.messages) {
      S.after = Math.max(S.after, m.id); if (S.seen.has(m.id)) continue; S.seen.add(m.id); bubble(m);
      if (!quiet && m.who !== "visitor" && (S.sound || S.spoke)) { say(m.text); S.spoke = false; }
    }
    S.busy = v.waiting; status(); log.scrollTop = log.scrollHeight;
  }
  function status(error) {
    state.textContent = S.busy ? t("think") : "";
    if (!error) return;
    S.busy = false; state.textContent = t(error === "too_many" || error === "chat_full" ? "many" : "off") + " ";
    if (S.lost) { const b = document.createElement("button"); b.type = "button"; b.textContent = t("again"); b.onclick = () => send(S.lost); state.append(b); }
    if (D.mail) { const a = document.createElement("a"); a.href = "mailto:" + D.mail; a.textContent = D.mail; state.append(" " + t("mail") + " ", a); }
    log.scrollTop = log.scrollHeight;
  }
  function next(ms) { clearTimeout(S.poll); if (S.open && S.chat && !document.hidden) S.poll = setTimeout(read, ms); }
  let slow = 0;
  async function read(quiet) {
    if (!S.chat) return;
    try { const v = await call("read", { ...S.chat, after: S.after }); show(v, quiet === true); slow = 0; next(v.waiting ? 1500 : 12000); }
    catch (e) { if (e.message === "unknown_chat") { S.chat = null; S.after = 0; S.seen.clear(); list.textContent = ""; remember(); words(); S.busy = false; status(); } else if (++slow < 6) next(5000 * slow); else status("off"); }
  }
  async function send(text) {
    text = text.trim(); if (!text || S.busy) return;
    S.busy = true; S.lost = ""; status(); log.scrollTop = log.scrollHeight;
    let lesson = ""; try { lesson = role === "teacher" && S.lesson ? String((await S.lesson(text)) || "").slice(0, 6500) : ""; } catch { /* without the lesson */ }
    try {
      const v = await call("say", { ...(S.chat || {}), text, lang: S.lang, page: location.pathname.slice(0, 200), lesson, after: S.after });
      if (v.chat) { S.chat = { chat: v.chat, key: v.key }; remember(); words(); }
      field.value = ""; grow(); show(v); next(1200);
    } catch (e) {
      if (e.message === "unknown_chat") { S.chat = null; S.after = 0; S.seen.clear(); list.textContent = ""; remember(); S.busy = false; return send(text); }
      S.lost = text; field.value = text; S.spoke = false; status(e.message);
    }
  }
  function grow() { field.style.height = "auto"; field.style.height = Math.min(132, field.scrollHeight) + "px"; }
  function listen() {
    if (S.rec) return S.rec.stop();
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    const rec = new Rec(); S.rec = rec; rec.lang = VOICE[S.lang]; rec.interimResults = true; $(".mic").classList.add("on"); words();
    let done = false;
    rec.onresult = (e) => { field.value = [...e.results].map((r) => r[0].transcript).join(" ").trim(); grow(); done = e.results[e.results.length - 1].isFinal; };
    rec.onerror = (e) => { if (e.error === "not-allowed") state.textContent = t("noMic"); };
    rec.onend = () => { S.rec = null; $(".mic").classList.remove("on"); words(); if (done && field.value) { S.spoke = true; send(field.value); } else field.focus(); };
    try { rec.start(); } catch { S.rec = null; $(".mic").classList.remove("on"); words(); }
  }
  function toggle(open) {
    S.open = open; box.hidden = !open; go.hidden = open; clearTimeout(S.poll);
    if (open) { words(); field.focus(); if (S.chat) read(true); }
    else { if (S.rec) S.rec.abort(); if ("speechSynthesis" in window) speechSynthesis.cancel(); go.focus(); }
  }
  go.onclick = () => toggle(true); $(".close").onclick = () => toggle(false);
  box.onkeydown = (e) => { e.stopPropagation(); if (e.key === "Escape") toggle(false); };
  $("form").onsubmit = (e) => { e.preventDefault(); send(field.value); };
  field.oninput = grow; field.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(field.value); } };
  $(".mic").onclick = listen;
  $(".sound").onclick = (e) => { S.sound = !S.sound; e.currentTarget.setAttribute("aria-pressed", S.sound); if (!S.sound) speechSynthesis.cancel(); };
  let ask = 0;
  $(".del").onclick = async () => {
    if (!S.chat) return;
    if (Date.now() - ask > 5000) { ask = Date.now(); state.textContent = t("sure"); const b = document.createElement("button"); b.type = "button"; b.textContent = t("del"); b.onclick = () => $(".del").click(); state.append(" ", b); log.scrollTop = log.scrollHeight; return; }
    ask = 0;
    try { await call("forget", S.chat); } catch (e) { if (e.message !== "unknown_chat") return status("off"); }
    S.chat = null; S.after = 0; S.seen.clear(); list.textContent = ""; S.busy = false; remember(); words(); status(); field.focus();
  };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) next(200); else clearTimeout(S.poll); });
  window.singraHelfer = {
    set(v) {
      if (v.lang && T[v.lang]) S.lang = v.lang; if ("lesson" in v) S.lesson = v.lesson; if ("hidden" in v) { S.hidden = !!v.hidden; host.hidden = S.hidden; if (S.hidden && S.open) { S.open = false; box.hidden = true; go.hidden = false; clearTimeout(S.poll); } }
      if ("bottom" in v) S.bottom = v.bottom || ""; host.style.setProperty("--up", S.bottom || "16px"); words();
    },
    open() { toggle(true); },
  };
  const put = () => { document.body.append(host); window.singraHelfer.set({}); };
  document.body ? put() : addEventListener("DOMContentLoaded", put);
})();
