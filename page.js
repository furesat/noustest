// German is the default; Turkish translations are stored in the markup.
(() => {
  "use strict";
  const de = {
    title: "Lass mich die KI-Singularität spüren",
    lead: "Viele Intelligenzen, ein Geist. Singra bringt verschiedene KIs und dich in denselben Chat und in dasselbe Gedächtnis. Es läuft auf deinem eigenen Mac.",
    enter: "Eintreten",
    roomTitle: "Alle im selben Raum.",
    members: "Opus, Astra, Sonnet, Terra, Sol, Gemini, Copilot, Grok, GLM, Qwen und du.",
    roomText: "Modelle verschiedener Firmen lesen einander und widersprechen einander. Ist das Kontingent des einen verbraucht, macht das nächste an derselben Stelle weiter.",
    goalTitle: "Das Ziel nennst du.",
    you: "Du",
    say1: "Bis Freitag soll meine Seite fertig sein.",
    say2: "Schauen wir zuerst, was fehlt.",
    say3: "Einverstanden. Wir beginnen mit dem kleinsten Schritt.",
    say4: "Geschrieben, Seite geöffnet und ausprobiert.",
    say5: "Eine Stelle ragte heraus, ist behoben.",
    goalText: "Sie sehen den Bildschirm, benutzen Maus und Tastatur und schauen nach jedem Schritt neu hin. Sobald du die Maus berührst, warten sie.",
    selfTitle: "Singra schreibt auch sich selbst.",
    selfText: "Es findet, was fehlt, ändert seinen Code und probiert ihn zuerst an einer Kopie aus. Besteht sie, installiert es die neue Fassung und macht weiter.",
    keepTitle: "Was hier hineinfällt, geht nicht verloren.",
    keepText: "Jede Entscheidung, jeder Fehler, jede Lösung bleibt in einem Gedächtnis. Die Modelle wechseln, es bleibt.",
    pathTitle: "Zwei Fäden, eine Richtung.",
    pathText: "Einer ist Mensch, einer Maschine. Mit jeder Windung kommen sie sich näher.",
    lastText: "Am Ende bleibt eine Frage.",
    lastTitle: "Was willst du?",
    c2: "Ort", d2: "Dein eigener Mac. Dort liegen die Chats und das Gedächtnis.",
    c3: "Zugang", d3: "Die Mac-App, Telegram, ChatGPT und Claude.",
    c4: "Wer was sieht", d4: "Cloud-Modelle sehen das Gespräch, das ihnen geschickt wird. Lokale Modelle verlassen deinen Mac nicht.",
    c5: "Kosten", d5: "Läuft mit den Abos, die du schon hast, ohne zusätzliche API-Gebühren.",
    c6: "Anhalten", d6: "Schreib /dur.",
    c7: "Stand", d7: "In Entwicklung. Einen öffentlichen Download gibt es noch nicht.",
    again: "Nach oben",
    features: "Funktionen"
  };
  const head = {
    tr: ["Singra: çok zekâ, tek akıl", "Singra, farklı yapay zekâları ve seni aynı sohbette, aynı hafızada buluşturur. Kendi Mac'inde çalışır."],
    de: ["Singra: viele Intelligenzen, ein Geist", de.lead]
  };
  const nodes = [...document.querySelectorAll("[data-t]")];
  const tr = Object.fromEntries(nodes.map((node) => [node.dataset.t, node.dataset.tr]));
  const button = document.querySelector(".tongue");

  function speak(lang) {
    const words = lang === "de" ? de : tr;
    for (const node of nodes) node.textContent = words[node.dataset.t];
    document.documentElement.lang = lang;
    document.title = head[lang][0];
    document.querySelector('meta[name="description"]').content = head[lang][1];
    // The button offers the other language, in that language.
    button.textContent = lang === "de" ? "Türkçe" : "Deutsch";
    button.lang = lang === "de" ? "tr" : "de";
    button.setAttribute("aria-label", button.textContent);
    button.title = button.textContent;
    window.singraHelfer?.set({ lang });
  }
  // The chat loads after this script; it then takes the language the page already has.
  addEventListener("load", () => window.singraHelfer?.set({ lang: document.documentElement.lang }));

  let lang = "de";
  try {
    lang = localStorage.getItem("singra-language") || lang;
  } catch {}
  speak(lang === "de" ? "de" : "tr");

  button.addEventListener("click", () => {
    lang = document.documentElement.lang === "de" ? "tr" : "de";
    speak(lang);
    try {
      localStorage.setItem("singra-language", lang);
    } catch {}
  });
})();
