/* Google AdSense loader for approved ORYNQIA editorial pages only. */
(() => {
  "use strict";
  const config = window.ORYNQIA_ADSENSE || {};
  if (config.enabled !== true || !/^ca-pub-\\d{16}$/.test(config.clientId || "")) return;

  const placements = Array.from(document.querySelectorAll("[data-orynqia-ad-slot]"));
  const ready = placements.filter((node) => {
    const key = node.getAttribute("data-orynqia-ad-slot");
    return key && /^\\d{6,20}$/.test(String((config.slots || {})[key] || ""));
  });
  if (!ready.length) return;

  ready.forEach((node) => {
    const slot = String(config.slots[node.getAttribute("data-orynqia-ad-slot")]);
    const ins = document.createElement("ins");
    ins.className = "adsbygoogle";
    ins.style.display = "block";
    ins.setAttribute("data-ad-client", config.clientId);
    ins.setAttribute("data-ad-slot", slot);
    ins.setAttribute("data-ad-format", "auto");
    ins.setAttribute("data-full-width-responsive", "true");
    node.replaceChildren(ins);
    node.dataset.active = "true";
  });

  const script = document.querySelector('script[data-orynqia-adsense-loader]');
  const render = () => {
    ready.forEach(() => {
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (_) {}
    });
  };
  if (script) {
    if (window.adsbygoogle) render();
    else script.addEventListener("load", render, { once: true });
    return;
  }
  const tag = document.createElement("script");
  tag.async = true;
  tag.crossOrigin = "anonymous";
  tag.dataset.orynqiaAdsenseLoader = "true";
  tag.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(config.clientId);
  tag.onload = render;
  document.head.appendChild(tag);
})();
