/*!
 * Bookfront booking embed (WEB-089 step 3). Plain script: no dependencies, no build step, no cookies, no tracking.
 *
 *   <script src="https://bookfront.ca/embed.js" data-shop="<slug>" data-mode="inline|button"
 *           data-lang="en|fr|es" data-accent="#b3202a" data-phone="780-555-0100" async></script>
 *
 * Only global: window.BookfrontEmbed. Several tags on one page are fine.
 */
(function () {
  "use strict";

  var NS = "BookfrontEmbed";
  if (window[NS] && window[NS].scan) {
    window[NS].scan(document.currentScript);
    return;
  }

  var FALLBACK_MS = 8000;
  var SMALL_PX = 640;
  var Z = 2147483000;
  var COPY = {
    en: { book: "Book now", close: "Close", trouble: "The booking form is not loading.", open: "Open the booking page", call: "or call" },
    fr: { book: "Réserver", close: "Fermer", trouble: "Le formulaire de réservation ne se charge pas.", open: "Ouvrir la page de réservation", call: "ou appelez le" },
    es: { book: "Reservar", close: "Cerrar", trouble: "El formulario de reserva no carga.", open: "Abrir la página de reservas", call: "o llame al" },
  };

  var instances = [];

  function css(el, rules) {
    // "all:initial" first so a site's own CSS resets and theme rules cannot reach our parts.
    el.style.cssText = "all:initial;" + rules;
  }

  function pickLang(raw) {
    var l = String(raw || document.documentElement.lang || "").slice(0, 2).toLowerCase();
    return COPY[l] ? l : "en";
  }

  function makeHost(script, key) {
    var m = script.getAttribute("data-shop") || "";
    if (!/^[a-z0-9-]+$/i.test(m)) return null;
    var src = script.getAttribute("src") || script.src || "";
    var origin;
    try {
      origin = new URL(src, document.baseURI).origin;
    } catch {
      return null;
    }
    if (!/^https?:/i.test(origin)) return null;
    var accent = (script.getAttribute("data-accent") || "").replace("#", "");
    if (!/^[0-9a-f]{6}$/i.test(accent)) accent = "";
    var phone = (script.getAttribute("data-phone") || "").trim().slice(0, 40);
    var lang = pickLang(script.getAttribute("data-lang"));
    var query = "?lang=" + lang + (accent ? "&accent=" + accent : "");
    return {
      key: key,
      slug: m,
      origin: origin,
      lang: lang,
      t: COPY[lang],
      accent: accent ? "#" + accent : "#1d4ed8",
      phone: phone,
      url: origin + "/book/" + encodeURIComponent(m) + query,
      plainUrl: origin + "/book/" + encodeURIComponent(m),
    };
  }

  function makeFrame(h) {
    var f = document.createElement("iframe");
    f.src = h.url;
    f.title = h.t.book;
    f.setAttribute("loading", "eager");
    f.setAttribute("scrolling", "no");
    css(f, "display:block;width:100%;height:560px;border:0;margin:0;padding:0;background:transparent;color-scheme:light;");
    return f;
  }

  function makeFallback(h) {
    var box = document.createElement("p");
    css(box, "display:block;margin:12px 0 0;padding:12px;font:15px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;background:#fffbeb;border:1px solid #fcd34d;border-radius:12px;");
    box.appendChild(document.createTextNode(h.t.trouble + " "));
    var a = document.createElement("a");
    a.href = h.plainUrl;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = h.t.open;
    css(a, "display:inline;color:#1d4ed8;text-decoration:underline;font-weight:600;cursor:pointer;");
    box.appendChild(a);
    var digits = h.phone.replace(/[^\d+]/g, "");
    if (h.phone && digits) {
      box.appendChild(document.createTextNode(" " + h.t.call + " "));
      var p = document.createElement("a");
      p.href = "tel:" + digits;
      p.textContent = h.phone;
      css(p, "display:inline;color:#1d4ed8;text-decoration:underline;font-weight:600;cursor:pointer;");
      box.appendChild(p);
    }
    box.setAttribute("data-bookfront", "fallback");
    return box;
  }

  /** One iframe plus its 8-second watch. `holder` is where the fallback line goes. */
  function attachFrame(inst, holder) {
    var frame = makeFrame(inst.h);
    holder.appendChild(frame);
    inst.frame = frame;
    inst.loaded = false;
    inst.timer = setTimeout(function () {
      if (inst.loaded || inst.fallback) return;
      inst.fallback = makeFallback(inst.h);
      holder.appendChild(inst.fallback);
    }, FALLBACK_MS);
  }

  function detachFrame(inst) {
    clearTimeout(inst.timer);
    if (inst.frame && inst.frame.parentNode) inst.frame.parentNode.removeChild(inst.frame);
    if (inst.fallback && inst.fallback.parentNode) inst.fallback.parentNode.removeChild(inst.fallback);
    inst.frame = inst.fallback = null;
    inst.loaded = false;
  }

  function onHeight(inst, height) {
    inst.loaded = true;
    clearTimeout(inst.timer);
    if (inst.fallback && inst.fallback.parentNode) inst.fallback.parentNode.removeChild(inst.fallback);
    inst.fallback = null;
    if (inst.frame) inst.frame.style.height = height + "px";
  }

  function buildInline(inst, script) {
    var wrap = document.createElement("div");
    wrap.setAttribute("data-bookfront", "inline");
    css(wrap, "display:block;width:100%;max-width:100%;margin:0;padding:0;");
    script.parentNode.insertBefore(wrap, script.nextSibling);
    inst.wrap = wrap;
    attachFrame(inst, wrap);
  }

  function buildButton(inst, script) {
    var h = inst.h;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("data-bookfront", "button");
    btn.textContent = h.t.book;
    css(
      btn,
      "display:inline-block;box-sizing:border-box;min-height:48px;padding:12px 24px;margin:0;border:0;border-radius:12px;" +
        "background:" + h.accent + ";color:#fff;font:600 16px/1.2 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;cursor:pointer;",
    );
    script.parentNode.insertBefore(btn, script.nextSibling);
    inst.wrap = btn;
    inst.button = btn;
    btn.addEventListener("click", function () {
      openPopup(inst);
    });
  }

  function layoutPopup(inst) {
    var small = window.innerWidth < SMALL_PX;
    inst.small = small;
    css(
      inst.panel,
      small
        ? "display:flex;flex-direction:column;box-sizing:border-box;position:fixed;top:0;left:0;right:0;bottom:0;width:100%;height:100%;background:#fff;overflow:hidden;"
        : "display:flex;flex-direction:column;box-sizing:border-box;position:relative;width:min(560px,94vw);max-height:90vh;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.35);",
    );
  }

  function openPopup(inst) {
    if (inst.overlay) return;
    var h = inst.h;
    var overlay = document.createElement("div");
    overlay.setAttribute("data-bookfront", "popup");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", h.t.book);
    css(
      overlay,
      "display:flex;align-items:center;justify-content:center;position:fixed;top:0;left:0;right:0;bottom:0;z-index:" + Z + ";background:rgba(15,23,42,.6);",
    );
    var panel = document.createElement("div");
    inst.panel = panel;
    var bar = document.createElement("div");
    css(bar, "display:flex;justify-content:flex-end;flex:none;padding:8px;background:#fff;");
    var close = document.createElement("button");
    close.type = "button";
    close.setAttribute("data-bookfront", "close");
    close.textContent = h.t.close;
    css(close, "display:inline-block;min-height:44px;min-width:44px;padding:8px 16px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:#0f172a;font:600 15px/1.2 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;cursor:pointer;");
    bar.appendChild(close);
    var body = document.createElement("div");
    css(body, "display:block;flex:1 1 auto;overflow:auto;-webkit-overflow-scrolling:touch;padding:0 4px 8px;");
    panel.appendChild(bar);
    panel.appendChild(body);
    overlay.appendChild(panel);
    layoutPopup(inst);

    inst.overlay = overlay;
    inst.prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.appendChild(overlay);
    attachFrame(inst, body);

    inst.onKey = function (e) {
      if (e.key === "Escape" || e.key === "Esc") {
        e.preventDefault();
        closePopup(inst);
      } else if (e.key === "Tab" && !overlay.contains(document.activeElement)) {
        e.preventDefault();
        close.focus();
      }
    };
    inst.onResize = function () {
      if ((window.innerWidth < SMALL_PX) !== inst.small) layoutPopup(inst);
    };
    document.addEventListener("keydown", inst.onKey, true);
    window.addEventListener("resize", inst.onResize);
    close.addEventListener("click", function () {
      closePopup(inst);
    });
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closePopup(inst);
    });
    close.focus();
  }

  function closePopup(inst) {
    if (!inst.overlay) return;
    document.removeEventListener("keydown", inst.onKey, true);
    window.removeEventListener("resize", inst.onResize);
    detachFrame(inst);
    if (inst.overlay.parentNode) inst.overlay.parentNode.removeChild(inst.overlay);
    inst.overlay = inst.panel = null;
    document.documentElement.style.overflow = inst.prevOverflow || "";
    if (inst.button) inst.button.focus();
  }

  // One shared listener for every embed on the page.
  window.addEventListener("message", function (e) {
    var d = e.data;
    if (!d || d.type !== "bookfront:height") return;
    var height = Number(d.height);
    if (!isFinite(height) || height < 50) return;
    height = Math.min(Math.ceil(height), 20000);
    for (var i = 0; i < instances.length; i++) {
      var inst = instances[i];
      // Only our own origin, only from our own iframe, only for our own shop.
      if (!inst.frame || e.source !== inst.frame.contentWindow) continue;
      if (e.origin !== inst.h.origin) continue;
      if (d.slug && d.slug !== inst.h.slug) continue;
      onHeight(inst, height);
    }
  });

  function scan(current) {
    var all = document.querySelectorAll("script[data-shop]");
    for (var i = 0; i < all.length; i++) {
      var s = all[i];
      if (s.getAttribute("data-bf-done")) continue;
      if (!/embed\.js(\?|#|$)/.test(s.getAttribute("src") || "")) continue;
      // Pasted twice with async: each run handles its own tag first, then any tag nobody has handled yet.
      if (current && current !== s && current.getAttribute && !current.getAttribute("data-bf-done")) continue;
      var h = makeHost(s, instances.length);
      s.setAttribute("data-bf-done", "1");
      if (!h || !s.parentNode) continue;
      var inst = { h: h };
      instances.push(inst);
      if ((s.getAttribute("data-mode") || "inline").toLowerCase() === "button") buildButton(inst, s);
      else buildInline(inst, s);
    }
  }

  window[NS] = { version: 1, instances: instances, scan: scan };
  scan(document.currentScript);
})();
