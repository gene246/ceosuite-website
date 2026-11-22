(() => {
  const messageType = "ceosuite-chatbot:state";
  const existingFrame = document.getElementById("ceosuite-chatbot-frame");
  if (existingFrame) return;

  const script = document.currentScript;
  const scriptUrl = new URL(script?.src || "/chatbot/embed.js", window.location.href);
  const widgetUrl = new URL("/chatbot/embed/", scriptUrl.origin);
  widgetUrl.searchParams.set("embed", "1");
  if (script?.dataset.open === "1") widgetUrl.searchParams.set("open", "1");
  if (window.location.origin && window.location.origin !== "null") {
    widgetUrl.searchParams.set("parentOrigin", window.location.origin);
  }

  const iframe = document.createElement("iframe");
  iframe.id = "ceosuite-chatbot-frame";
  iframe.title = "CEOSUITE chatbot";
  iframe.src = widgetUrl.toString();
  iframe.setAttribute("allowtransparency", "true");
  iframe.setAttribute("scrolling", "no");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.border = "0";
  iframe.style.margin = "0";
  iframe.style.padding = "0";
  iframe.style.background = "transparent";
  iframe.style.colorScheme = "normal";
  iframe.style.display = "block";
  iframe.style.overflow = "hidden";
  iframe.style.zIndex = script?.dataset.zIndex || "2147483647";
  iframe.style.transition = "width .28s ease, height .28s ease";

  function setFrameSize({ open = false, sidePanelOpen = false } = {}) {
    if (!open) {
      iframe.style.width = "240px";
      iframe.style.height = "96px";
      return;
    }
    iframe.style.width = sidePanelOpen
      ? "min(930px, calc(100vw - 8px))"
      : "min(520px, calc(100vw - 8px))";
    iframe.style.height = "min(820px, calc(100dvh - 8px))";
  }

  window.addEventListener("message", (event) => {
    if (event.origin !== scriptUrl.origin) return;
    const data = event.data || {};
    if (data.type !== messageType) return;
    setFrameSize(data);
  });

  function mount() {
    document.body.appendChild(iframe);
    setFrameSize({ open: script?.dataset.open === "1" });
  }

  if (document.body) {
    mount();
  } else {
    window.addEventListener("DOMContentLoaded", mount, { once: true });
  }
})();