/**
 * One script, three uses:
 *   1. <script src=".../embed.js" data-key="..."> draws the form where the tag sits (shadow DOM, so site CSS cannot break it).
 *   2. data-hosted on the hosted page /f/:key draws the same form as a full page with title, logo and background.
 *   3. data-preview only defines window.FillinEmbed.render(), which the dashboard builder calls for its live preview.
 * Plain ES2017, no dependencies. All text is set with textContent, never innerHTML.
 */
import { SMILEYS, SMILEY_FACES } from "@formpilot/shared";

export const EMBED_JS = String.raw`(function () {
  "use strict";
  var script = document.currentScript;
  if (!script) return;
  var api = new URL(script.src).origin;
  var FONT = { inherit: "inherit", sans: "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif", serif: "Georgia,'Times New Roman',serif", mono: "ui-monospace,SFMono-Regular,Menlo,monospace", chunky: "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif" };
  // Fonts declared inside a shadow root are ignored, so the display face is declared once on the page itself.
  function loadChunky() {
    if (document.getElementById("fillin-chunky")) return;
    var st = document.createElement("style"); st.id = "fillin-chunky";
    st.textContent = "@font-face{font-family:'Fillin Chunky';src:url(" + api + "/fonts/chunky.woff2) format('woff2');font-display:swap;font-weight:400}";
    document.head.appendChild(st);
  }
  var EASE = "cubic-bezier(.23,1,.32,1)";
  var SMILEYS = ${JSON.stringify(SMILEYS)}, FACES = ${JSON.stringify(SMILEY_FACES)};

  var CSS = "[hidden]{display:none!important}:host{display:block;font:inherit;color:inherit}*{box-sizing:border-box}" +
    ".wrap{font:inherit;color:inherit;max-width:100%}" +
    ".card{background:#fff;color:#1b1a17;border-radius:calc(var(--fp-radius) + 6px);padding:32px;box-shadow:0 1px 3px rgba(0,0,0,.08),0 12px 32px rgba(0,0,0,.07)}" +
    ".brand{display:block;margin-top:20px;font-size:12px;line-height:1.4;color:#8a857c;text-align:center;text-decoration:none}.brand strong{font-weight:600;color:#57534b}@media (hover:hover) and (pointer:fine){.brand:hover{text-decoration:underline}}" +
    ".logo{display:block;max-height:40px;max-width:180px;margin:0 0 20px}" +
    "h1{font-size:26px;line-height:1.2;font-weight:600;margin:0 0 8px;letter-spacing:-.01em}.desc{margin:0 0 24px;color:#57534b;line-height:1.5}" +
    ".row{margin:0 0 16px}label,legend{display:block;font-size:14px;font-weight:600;margin:0 0 6px;padding:0}" +
    "fieldset{border:0;margin:0 0 16px;padding:0}.opt{display:flex;align-items:center;gap:8px;font-weight:400;margin:0 0 8px;cursor:pointer}" +
    ".opt input{width:16px;height:16px;margin:0;accent-color:var(--fp-accent)}.req{color:var(--fp-accent);margin-left:2px}" +
    "input[type=text],input[type=email],input[type=tel],input[type=number],input[type=date],input[type=url],select,textarea{width:100%;font:inherit;font-size:15px;color:inherit;padding:10px 12px;border:1px solid var(--fp-border,rgba(0,0,0,.25));border-radius:var(--fp-radius);background:var(--fp-bg,#fff);transition:border-color 150ms " + EASE + ",box-shadow 150ms " + EASE + "}" +
    "textarea{min-height:96px;resize:vertical}input:focus-visible,select:focus-visible,textarea:focus-visible{outline:none;border-color:var(--fp-accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--fp-accent) 22%,transparent)}" +
    "button{font:inherit;font-size:15px;font-weight:600;padding:12px 22px;border:0;border-radius:var(--fp-radius);background:var(--fp-accent);color:var(--fp-accent-text);cursor:pointer;transition:transform 160ms " + EASE + ",opacity 160ms " + EASE + "}" +
    "button:active{transform:scale(.97)}button[disabled]{opacity:.65;cursor:default}button:focus-visible{outline:2px solid var(--fp-accent);outline-offset:3px}" +
    ".hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}" +
    ".status{min-height:20px;margin:12px 0 0;font-size:14px;color:#b42318}.status.note{color:#57534b}" +
    ".panel{display:flex;gap:12px;align-items:flex-start;padding:4px 0;animation:in 320ms " + EASE + " both}" +
    ".chunky h1,.chunky .panel strong,.chunky button{font-family:'Fillin Chunky','Arial Black',Impact,sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:.01em}.chunky h1{font-size:34px;line-height:1;margin-bottom:12px}.chunky .desc{margin-top:4px}.chunky .panel strong{font-size:20px}" +
    ".bold input[type=text],.bold input[type=email],.bold input[type=tel],.bold input[type=number],.bold input[type=date],.bold input[type=url],.bold select,.bold textarea,.bold .scale .face{border:2px solid #17150f}" +
    ".bold button{border:2.5px solid #17150f;box-shadow:4px 4px 0 #17150f;transition:transform 120ms " + EASE + ",box-shadow 120ms " + EASE + "}.bold button:active{transform:translate(4px,4px);box-shadow:0 0 0 #17150f}.bold .tick{border:2px solid #17150f}.bold .req{color:#17150f}" +
    ".tick{flex:none;width:28px;height:28px;border-radius:50%;background:var(--fp-accent);color:var(--fp-accent-text);display:grid;place-items:center;font-size:15px}.panel p{margin:3px 0 0}" +
    ".sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;margin:0}" +
    ".choices{display:flex;flex-wrap:wrap;gap:6px}.pick{position:relative;display:inline-flex;flex-direction:column;align-items:center;margin:0;font-weight:400;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    ".pick input:focus-visible+.face{outline:2px solid var(--fp-accent);outline-offset:2px}.face{transition:color 120ms " + EASE + ",background-color 150ms " + EASE + ",border-color 150ms " + EASE + ",transform 160ms " + EASE + ",filter 160ms " + EASE + ",opacity 160ms " + EASE + "}" +
    ".rating .choices{gap:2px}.rating .face{font-size:32px;line-height:1;padding:0 2px;color:rgba(0,0,0,.16);border-radius:6px}.rating .pick.on .face{color:#f5b301}.rating .pick:active .face{transform:scale(.86)}" +
    ".scale .choices{flex-wrap:nowrap;gap:4px}.scale .pick{flex:1 1 0;min-width:0;max-width:52px}.scale .face{width:100%;height:40px;padding:0;display:grid;place-items:center;font-size:15px;border:1px solid var(--fp-border,rgba(0,0,0,.22));border-radius:var(--fp-radius);background:var(--fp-bg,#fff)}" +
    ".scale .pick.on .face{background:var(--fp-accent);border-color:var(--fp-accent);color:var(--fp-accent-text)}.scale .pick:active .face{transform:scale(.94)}" +
    ".ends{display:flex;justify-content:space-between;gap:12px;margin-top:8px;font-size:12px;color:#57534b}" +
    ".smiley .choices{gap:4px;flex-wrap:nowrap}.smiley .pick{flex:1 1 0;min-width:0;max-width:96px;text-align:center}.smiley .face{font-size:34px;line-height:1;filter:grayscale(1);opacity:.5}.smiley .pick.on .face{filter:none;opacity:1;transform:scale(1.15)}.cap{margin-top:6px;font-size:11px;color:#57534b}.smiley .pick.on .cap{color:inherit;font-weight:600}" +
    "@media (hover:hover) and (pointer:fine){.scale .pick:hover .face{border-color:var(--fp-accent)}.smiley .pick:hover .face{filter:none;opacity:.9}}" +
    "@keyframes in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}" +
    "@media (max-width:480px){.card{padding:20px}.scale .choices{gap:2px}}" +
    "@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}";

  function el(tag, props, kids) {
    var n = document.createElement(tag);
    for (var k in props || {}) { if (k === "text") n.textContent = props[k]; else n.setAttribute(k, props[k]); }
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }
  function contrast(hex) {
    var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6 ? "#1b1a17" : "#ffffff";
  }

  /** Draws cfg into host. Safe to call again with new cfg (the builder does, on every edit). */
  function render(host, cfg, o) {
    o = o || {};
    var root = host.shadowRoot || host.attachShadow({ mode: "open" });
    while (root.firstChild) root.removeChild(root.firstChild);
    var style = el("style"); style.textContent = CSS; root.appendChild(style);
    var theme = cfg.theme || {}, page = cfg.page || {};
    var accent = /^#[0-9a-fA-F]{6}$/.test(o.accent || "") ? o.accent : (theme.accent || "#1b1a17");
    var wrap = el("div", { class: (o.hosted ? "wrap card" : "wrap") + (theme.font === "chunky" ? " chunky" : "") + (theme.bold ? " bold" : "") });
    if (theme.font === "chunky") loadChunky();
    wrap.style.setProperty("--fp-accent", accent);
    wrap.style.setProperty("--fp-accent-text", contrast(accent));
    if (o.hosted && theme.css && theme.css.card) wrap.style.cssText += ";" + theme.css.card;
    wrap.style.setProperty("--fp-radius", (theme.radius == null ? 8 : theme.radius) + "px");
    // "Match my site" needs a site. On the hosted page there is none, so it falls back to a clean sans font.
    var font = theme.font && theme.font !== "inherit" ? theme.font : (o.hosted ? "sans" : "inherit");
    if (font !== "inherit") wrap.style.fontFamily = FONT[font] || "inherit";
    root.appendChild(wrap);

    // Free plans show "Powered by Fillinn". The server decides, so upgrading removes it everywhere at once.
    function show(node) {
      while (wrap.lastChild) wrap.removeChild(wrap.lastChild);
      wrap.appendChild(node);
      if (cfg.branding) {
        var a = el("a", { class: "brand", href: cfg.branding.url, target: "_blank", rel: "noopener" });
        a.appendChild(document.createTextNode("Powered by ")); a.appendChild(el("strong", { text: "Fillinn" }));
        wrap.appendChild(a);
      }
    }
    function emit(name, detail) { host.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, detail: detail })); }

    var head = el("div");
    if (o.hosted) {
      if (theme.logoUrl) head.appendChild(el("img", { class: "logo", src: theme.logoUrl, alt: "" }));
      if (page.title) head.appendChild(el("h1", { text: page.title }));
      if (page.description) head.appendChild(el("p", { class: "desc", text: page.description }));
    }

    var items = [], byName = {};
    var form = el("form");
    cfg.fields.forEach(function (f, i) {
      var id = "fp" + i, star = f.required ? el("span", { class: "req", "aria-hidden": "true", text: "*" }) : null;
      var row, ctls = [], read;
      if (f.type === "radio" || f.type === "checkboxes") {
        row = el("fieldset");
        var lg = el("legend", { text: f.label }); if (star) lg.appendChild(star); row.appendChild(lg);
        ctls = f.options.map(function (opt, j) {
          var inp = el("input", { type: f.type === "radio" ? "radio" : "checkbox", name: id, value: opt });
          if (f.type === "radio" && f.required && j === 0) inp.required = true;
          row.appendChild(el("label", { class: "opt" }, [inp, el("span", { text: opt })]));
          return inp;
        });
        read = function () {
          var v = ctls.filter(function (x) { return x.checked; }).map(function (x) { return x.value; });
          return f.type === "radio" ? (v[0] || "") : v;
        };
      } else if (f.type === "rating" || f.type === "scale" || f.type === "smiley") {
        // Satisfaction blocks: real radio buttons (keyboard and screen readers work), drawn as stars, numbered tiles or faces.
        row = el("fieldset", { class: f.type });
        var lgd = el("legend", { text: f.label }); if (star) lgd.appendChild(star); row.appendChild(lgd);
        var sc = f.scale || {}, lo = f.type === "scale" ? (sc.min == null ? 0 : sc.min) : 1, hi = f.type === "smiley" ? 5 : (sc.max || (f.type === "rating" ? 5 : 10));
        var choices = []; for (var q = lo; q <= hi; q++) choices.push(f.type === "smiley" ? SMILEYS[q - 1] : String(q));
        var box = el("div", { class: "choices" }), picks = [];
        ctls = choices.map(function (c, j) {
          var inp = el("input", { type: "radio", name: id, value: c, class: "sr" });
          if (f.required && j === 0) inp.required = true;
          var kids = [inp, el("span", { class: "face", "aria-hidden": "true", text: f.type === "rating" ? "★" : f.type === "smiley" ? FACES[j] : c })];
          if (f.type === "rating") kids.push(el("span", { class: "sr", text: c + (c === "1" ? " star" : " stars") }));
          if (f.type === "smiley") kids.push(el("span", { class: "cap", text: c }));
          var lab = el("label", { class: "pick" }, kids); picks.push(lab); box.appendChild(lab);
          return inp;
        });
        row.appendChild(box);
        if (f.type === "scale") row.appendChild(el("div", { class: "ends", "aria-hidden": "true" }, [el("span", { text: lo + " · " + (sc.low || "Not likely") }), el("span", { text: (sc.high || "Very likely") + " · " + hi })]));
        var paint = (function (ctl, labs, stars) {
          return function (hover) {
            var sel = -1; ctl.forEach(function (x, j) { if (x.checked) sel = j; });
            var upto = hover == null ? sel : hover;
            labs.forEach(function (lab, j) { lab.classList.toggle("on", stars ? j <= upto : j === sel); });
          };
        })(ctls, picks, f.type === "rating");
        box.addEventListener("change", function () { paint(); });
        if (f.type === "rating") {
          picks.forEach(function (lab, j) { lab.addEventListener("mouseenter", function () { paint(j); }); });
          box.addEventListener("mouseleave", function () { paint(); });
        }
        read = (function (ctl) { return function () { var v = ""; ctl.forEach(function (x) { if (x.checked) v = x.value; }); return v; }; })(ctls);
      } else if (f.type === "checkbox") {
        row = el("div", { class: "row" });
        var cb = el("input", { type: "checkbox", id: id }); if (f.required) cb.required = true;
        var sp = el("span", { text: f.label }); if (star) sp.appendChild(star);
        row.appendChild(el("label", { class: "opt", for: id }, [cb, sp]));
        ctls = [cb]; read = function () { return cb.checked ? "Yes" : ""; };
      } else {
        row = el("div", { class: "row" });
        var lab = el("label", { for: id, text: f.label }); if (star) lab.appendChild(star); row.appendChild(lab);
        var ctl;
        if (f.type === "textarea") ctl = el("textarea", { id: id, placeholder: f.placeholder || f.label });
        else if (f.type === "select") {
          ctl = el("select", { id: id }); ctl.appendChild(el("option", { value: "", text: "Choose" }));
          f.options.forEach(function (opt) { ctl.appendChild(el("option", { value: opt, text: opt })); });
        } else { ctl = el("input", { id: id, type: f.type, placeholder: f.placeholder || f.label }); if (f.type === "number") ctl.setAttribute("step", "any"); }
        if (f.required) ctl.required = true;
        row.appendChild(ctl); ctls = [ctl]; read = function () { return ctl.value.trim(); };
      }
      var it = { f: f, row: row, ctls: ctls, read: read, hidden: false };
      items.push(it); byName[f.name] = it; form.appendChild(row);
    });

    // "Show only if" rules. A field whose parent is hidden is hidden too, and a hidden field is neither validated nor sent.
    function value(name) { var it = byName[name]; return !it || it.hidden ? "" : it.read(); }
    function num(v) { var i = SMILEYS.indexOf(v); return i > -1 ? i + 1 : String(v).trim() === "" ? NaN : Number(v); }
    function test(c) {
      var v = value(c.field), a = Array.isArray(v) ? v : [v];
      if (c.op === "is_filled") return a.some(function (x) { return x !== ""; });
      if (c.op === "equals") return a.indexOf(c.value) > -1;
      if (c.op === "not_equals") return a.indexOf(c.value) === -1;
      if (c.op === "gte" || c.op === "lte") {
        var t = num(c.value);
        return a.some(function (x) { var n = num(x); return !isNaN(n) && !isNaN(t) && (c.op === "gte" ? n >= t : n <= t); });
      }
      if (c.op === "contains") return a.some(function (x) { return String(x).toLowerCase().indexOf(String(c.value).toLowerCase()) > -1; });
      return true;
    }
    function refresh() {
      items.forEach(function (it) {
        if (!it.f.showIf) return;
        var parent = byName[it.f.showIf.field];
        var visible = !!parent && !parent.hidden && test(it.f.showIf);
        it.hidden = !visible; it.row.hidden = !visible;
        it.ctls.forEach(function (c) { c.disabled = !visible; });
      });
    }
    form.addEventListener("input", refresh); form.addEventListener("change", refresh); refresh();

    var hp = el("input", { type: "checkbox", tabindex: "-1", autocomplete: "off", "aria-hidden": "true" });
    form.appendChild(el("div", { class: "hp" }, [hp]));
    var button = el("button", { type: "submit", text: o.button || "Send" });
    var status = el("p", { class: "status", role: "alert" });
    form.appendChild(button); form.appendChild(status);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (o.preview) { status.className = "status note"; status.textContent = "Preview only. Nothing is sent."; return; }
      var body = { access_key: o.key };
      if (hp.checked) body.botcheck = "on";
      items.forEach(function (it) {
        if (it.hidden) return;
        var v = it.read();
        if (v !== "" && !(Array.isArray(v) && !v.length)) body[it.f.name] = v;
      });
      // Hidden fields: URL parameters of the page the form is on (utm_source and friends).
      var qs = new URLSearchParams(o.search != null ? o.search : location.search);
      (cfg.hidden || []).forEach(function (name) { var v = qs.get(name); if (v && !(name in body)) body[name] = v.slice(0, 500); });
      var label = button.textContent;
      button.disabled = true; button.textContent = "Sending"; status.className = "status"; status.textContent = "";
      fetch(api + "/submit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), credentials: "omit" })
        .then(function (r) {
          if (r.ok) return done();
          status.textContent = r.status === 429 ? "Too many attempts. Please wait a minute and try again."
            : r.status === 404 ? "This form is not accepting messages right now." : "Something went wrong. Please try again.";
          fail(label);
        })
        .catch(function () { status.textContent = "Could not reach the server. Check your connection and try again."; fail(label); });
    });
    function fail(label) { button.disabled = false; button.textContent = label; }
    function done() {
      emit("fillin:success", { key: o.key });
      if (cfg.redirectUrl) { window.location.assign(cfg.redirectUrl); return; }
      var msg = page.thanks || o.success || "Your message was sent. We will be in touch soon.";
      var panel = el("div", { class: "panel", role: "status" }, [
        el("span", { class: "tick", "aria-hidden": "true", text: "✓" }),
        el("div", {}, [el("strong", { text: "Thank you" }), el("p", { text: msg })]),
      ]);
      var out = el("div"); if (o.hosted) { if (theme.logoUrl) out.appendChild(el("img", { class: "logo", src: theme.logoUrl, alt: "" })); }
      out.appendChild(panel); show(out);
    }

    var all = el("div"); all.appendChild(head); all.appendChild(form); show(all);
    emit("fillin:ready", { key: o.key });
  }

  window.FillinEmbed = { render: render };
  if (script.hasAttribute("data-preview")) return;

  var key = script.getAttribute("data-key");
  if (!key) { console.warn("Fillinn: add data-key=\"YOUR_ACCESS_KEY\" to the script tag."); return; }
  var hosted = script.hasAttribute("data-hosted");
  var host = document.createElement("div");
  host.setAttribute("data-fillin", "");
  if (hosted) { host.style.cssText = "width:100%;max-width:560px"; document.body.appendChild(host); }
  else {
    var target = script.getAttribute("data-target"), mount = target ? document.querySelector(target) : null;
    if (mount) mount.appendChild(host); else script.parentNode.insertBefore(host, script.nextSibling);
  }
  function message(text) { var d = el("div"); d.textContent = text; var r = host.shadowRoot || host.attachShadow({ mode: "open" }); r.appendChild(d); }

  fetch(api + "/form/" + encodeURIComponent(key), { credentials: "omit" })
    .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
    .then(function (cfg) {
      if (hosted) {
        document.title = (cfg.page && cfg.page.title) || "Form";
        var th = cfg.theme || {}, css = th.css;
        if (css && css.wall) {
          var b = document.body.style;
          b.background = css.wall; b.backgroundSize = css.size; b.backgroundAttachment = "fixed"; b.backgroundRepeat = css.size === "auto" ? "no-repeat" : "repeat";
          if (css.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
            var st = document.createElement("style");
            st.textContent = "@keyframes fpdrift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}";
            document.head.appendChild(st); b.animation = "fpdrift 22s ease-in-out infinite";
          }
        } else if (th.bg) document.body.style.background = th.bg;
      }
      render(host, cfg, { key: key, hosted: hosted, accent: script.getAttribute("data-accent"), button: script.getAttribute("data-button"), success: script.getAttribute("data-success") });
    })
    .catch(function (e) { message(e === 404 ? "This form is not accepting messages right now." : "The form could not be loaded."); });
})();
`;
