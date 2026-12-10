/**
 * The script a site owner adds with <script src=".../embed.js" data-key="...">.
 * It draws the form inside a shadow root (so the host page's CSS cannot break it and ours cannot leak),
 * reads the current fields from /form/:key, and posts JSON to /submit. Plain ES2017, no dependencies,
 * every piece of text is set with textContent, never innerHTML.
 */
export const EMBED_JS = String.raw`(function () {
  "use strict";
  var script = document.currentScript;
  if (!script) return;
  var key = script.getAttribute("data-key");
  if (!key) { console.warn("FormPilot: add data-key=\"YOUR_ACCESS_KEY\" to the script tag."); return; }
  var api = new URL(script.src).origin;

  var host = document.createElement("div");
  host.setAttribute("data-formpilot", "");
  var target = script.getAttribute("data-target");
  var mount = target ? document.querySelector(target) : null;
  if (mount) mount.appendChild(host); else script.parentNode.insertBefore(host, script.nextSibling);
  var accent = script.getAttribute("data-accent");
  if (accent) host.style.setProperty("--fp-accent", accent);
  var root = host.attachShadow({ mode: "open" });

  var CSS = ":host{display:block;font:inherit;color:inherit}" +
    "*{box-sizing:border-box}" +
    "form,.panel{font:inherit;color:inherit;max-width:100%}" +
    ".row{margin:0 0 16px}" +
    "label,legend{display:block;font-size:14px;font-weight:600;margin:0 0 6px;padding:0}" +
    "fieldset{border:0;margin:0 0 16px;padding:0}" +
    ".opt{display:flex;align-items:center;gap:8px;font-weight:400;margin:0 0 8px;cursor:pointer}" +
    ".opt input{width:16px;height:16px;margin:0;accent-color:var(--fp-accent,#1b1a17)}" +
    ".req{color:var(--fp-accent,#1b1a17);margin-left:2px}" +
    "input[type=text],input[type=email],input[type=tel],input[type=number],input[type=date],input[type=url],select,textarea{width:100%;font:inherit;font-size:15px;color:inherit;padding:10px 12px;border:1px solid var(--fp-border,rgba(0,0,0,.25));border-radius:var(--fp-radius,8px);background:var(--fp-bg,#fff);transition:border-color 150ms cubic-bezier(.23,1,.32,1),box-shadow 150ms cubic-bezier(.23,1,.32,1)}" +
    "textarea{min-height:96px;resize:vertical}" +
    "input:focus-visible,select:focus-visible,textarea:focus-visible{outline:none;border-color:var(--fp-accent,#1b1a17);box-shadow:0 0 0 3px color-mix(in srgb,var(--fp-accent,#1b1a17) 22%,transparent)}" +
    "button{font:inherit;font-size:15px;font-weight:600;padding:12px 22px;border:0;border-radius:var(--fp-radius,8px);background:var(--fp-accent,#1b1a17);color:var(--fp-accent-text,#fff);cursor:pointer;transition:transform 160ms cubic-bezier(.23,1,.32,1),opacity 160ms cubic-bezier(.23,1,.32,1)}" +
    "button:active{transform:scale(.97)}button[disabled]{opacity:.65;cursor:default}button:focus-visible{outline:2px solid var(--fp-accent,#1b1a17);outline-offset:3px}" +
    ".hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}" +
    ".status{min-height:20px;margin:12px 0 0;font-size:14px;color:#b42318}" +
    ".panel{display:flex;gap:12px;align-items:flex-start;padding:4px 0;animation:in 320ms cubic-bezier(.23,1,.32,1) both}" +
    ".tick{flex:none;width:28px;height:28px;border-radius:50%;background:var(--fp-accent,#1b1a17);color:var(--fp-accent-text,#fff);display:grid;place-items:center;font-size:15px}" +
    ".panel p{margin:3px 0 0}" +
    "@keyframes in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}" +
    "@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}";

  var style = document.createElement("style");
  style.textContent = CSS;
  root.appendChild(style);

  function el(tag, props, kids) {
    var n = document.createElement(tag);
    for (var k in props || {}) { if (k === "text") n.textContent = props[k]; else n.setAttribute(k, props[k]); }
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }
  function message(text) {
    var panel = el("div", { class: "panel", role: "status" });
    panel.appendChild(el("p", { text: text }));
    return panel;
  }
  function show(node) {
    while (root.lastChild && root.lastChild !== style) root.removeChild(root.lastChild);
    root.appendChild(node);
  }
  function emit(name, detail) { host.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, detail: detail })); }

  fetch(api + "/form/" + encodeURIComponent(key), { credentials: "omit" })
    .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
    .then(build)
    .catch(function (e) { show(message(e === 404 ? "This form is not accepting messages right now." : "The form could not be loaded.")); });

  function build(cfg) {
    var readers = [];
    var form = el("form", { novalidate: "" });
    form.removeAttribute("novalidate");
    cfg.fields.forEach(function (f, i) {
      var id = "fp" + i;
      var star = f.required ? el("span", { class: "req", "aria-hidden": "true", text: "*" }) : null;
      var row;
      if (f.type === "radio" || f.type === "checkboxes") {
        row = el("fieldset");
        var lg = el("legend", { text: f.label });
        if (star) lg.appendChild(star);
        row.appendChild(lg);
        var inputs = f.options.map(function (o, j) {
          var inp = el("input", { type: f.type === "radio" ? "radio" : "checkbox", name: f.name, value: o });
          if (f.type === "radio" && f.required && j === 0) inp.required = true;
          row.appendChild(el("label", { class: "opt" }, [inp, el("span", { text: o })]));
          return inp;
        });
        readers.push(function () {
          var v = inputs.filter(function (x) { return x.checked; }).map(function (x) { return x.value; });
          return f.type === "radio" ? (v[0] || "") : v;
        });
      } else if (f.type === "checkbox") {
        row = el("div", { class: "row" });
        var cb = el("input", { type: "checkbox", id: id });
        if (f.required) cb.required = true;
        var span = el("span", { text: f.label });
        if (star) span.appendChild(star);
        row.appendChild(el("label", { class: "opt", for: id }, [cb, span]));
        readers.push(function () { return cb.checked ? "Yes" : ""; });
      } else {
        row = el("div", { class: "row" });
        var lab = el("label", { for: id, text: f.label });
        if (star) lab.appendChild(star);
        row.appendChild(lab);
        var ctl;
        if (f.type === "textarea") ctl = el("textarea", { id: id, placeholder: f.placeholder || "" });
        else if (f.type === "select") {
          ctl = el("select", { id: id });
          ctl.appendChild(el("option", { value: "", text: "Choose" }));
          f.options.forEach(function (o) { ctl.appendChild(el("option", { value: o, text: o })); });
        } else {
          ctl = el("input", { id: id, type: f.type, placeholder: f.placeholder || "" });
          if (f.type === "number") ctl.setAttribute("step", "any");
        }
        if (f.required) ctl.required = true;
        row.appendChild(ctl);
        readers.push(function () { return ctl.value.trim(); });
      }
      form.appendChild(row);
    });

    var hp = el("input", { type: "checkbox", tabindex: "-1", autocomplete: "off", "aria-hidden": "true" });
    form.appendChild(el("div", { class: "hp" }, [hp]));
    var button = el("button", { type: "submit", text: script.getAttribute("data-button") || "Send" });
    var status = el("p", { class: "status", role: "alert" });
    form.appendChild(button);
    form.appendChild(status);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var body = { access_key: key };
      if (hp.checked) body.botcheck = "on";
      cfg.fields.forEach(function (f, i) {
        var v = readers[i]();
        if (v !== "" && !(Array.isArray(v) && !v.length)) body[f.name] = v;
      });
      var label = button.textContent;
      button.disabled = true; button.textContent = "Sending"; status.textContent = "";
      fetch(api + "/submit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), credentials: "omit" })
        .then(function (r) {
          if (r.ok) return done();
          status.textContent = r.status === 429 ? "Too many attempts. Please wait a minute and try again."
            : r.status === 404 ? "This form is not accepting messages right now."
            : "Something went wrong. Please try again.";
          fail(label);
        })
        .catch(function () { status.textContent = "Could not reach the server. Check your connection and try again."; fail(label); });
    });
    function fail(label) { button.disabled = false; button.textContent = label; }
    function done() {
      emit("formpilot:success", { key: key });
      if (cfg.redirectUrl) { window.location.assign(cfg.redirectUrl); return; }
      var panel = el("div", { class: "panel", role: "status" }, [
        el("span", { class: "tick", "aria-hidden": "true", text: "✓" }),
        el("div", {}, [el("strong", { text: "Thank you" }), el("p", { text: script.getAttribute("data-success") || "Your message was sent. We will be in touch soon." })]),
      ]);
      show(panel);
    }
    show(form);
    emit("formpilot:ready", { key: key });
  }
})();
`;
