(function () {
  var history = [];
  var css = "#hc-open{position:fixed;left:18px;bottom:18px;z-index:40;background:#695343;color:#fff;border:0;border-radius:999px;padding:13px 18px;font:600 15px system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px #0003}" +
    "#hc-box{position:fixed;left:18px;bottom:78px;z-index:41;width:min(340px,calc(100vw - 36px));height:min(460px,calc(100vh - 110px));background:#FBF8F2;color:#49372B;border:1px solid #E5DED3;border-radius:14px;box-shadow:0 10px 34px #0004;display:none;flex-direction:column;overflow:hidden;font:14px/1.5 system-ui,sans-serif}" +
    "#hc-box.on{display:flex}#hc-head{background:#695343;color:#fff;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;font-weight:600}#hc-head button{background:none;border:0;color:#fff;font-size:20px;cursor:pointer}" +
    "#hc-log{flex:1;overflow-y:auto;padding:12px}#hc-log div{padding:8px 11px;border-radius:10px;margin-bottom:8px;white-space:pre-wrap;overflow-wrap:anywhere;background:#fff;border:1px solid #E5DED3;width:fit-content;max-width:90%}#hc-log div.me{margin-left:auto;background:#EDE1D0}#hc-log a{color:#986B45}" +
    "#hc-form{display:flex;gap:6px;padding:10px;border-top:1px solid #E5DED3}#hc-form input{flex:1;min-width:0;border:1px solid #E5DED3;border-radius:8px;padding:9px;font-size:16px}#hc-form button{background:#B98255;color:#fff;border:0;border-radius:8px;padding:0 14px;cursor:pointer}";
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var wrap = document.createElement("div");
  wrap.innerHTML = '<button id="hc-open" type="button" aria-expanded="false">Ask our AI</button>' +
    '<div id="hc-box" role="dialog" aria-label="Chat assistant"><div id="hc-head"><span>HIDE &amp; CRAFT AI assistant</span><button type="button" aria-label="Close">&times;</button></div>' +
    '<div id="hc-log" aria-live="polite"></div><form id="hc-form"><input maxlength="500" placeholder="Ask about jackets, sizes, shipping" aria-label="Your message" required><button>Send</button></form></div>';
  document.body.appendChild(wrap);

  var open = wrap.querySelector("#hc-open"), box = wrap.querySelector("#hc-box"), log = wrap.querySelector("#hc-log"),
    form = wrap.querySelector("#hc-form"), input = form.querySelector("input"), send = form.querySelector("button");

  // Text is added as text nodes; only our own site and WhatsApp links become clickable.
  function show(el, text) {
    el.textContent = "";
    text.split(/(https:\/\/(?:www\.hideandcrafts\.com|wa\.me)\/[^\s)]*[^\s).,!?])/).forEach(function (part, i) {
      if (i % 2) {
        var a = document.createElement("a");
        a.href = part;
        a.textContent = part.indexOf("wa.me") > -1 ? "Chat on WhatsApp" : part.indexOf("/products/") > -1 ? "View product" : "Open page";
        el.appendChild(a);
      } else el.appendChild(document.createTextNode(part));
    });
    log.scrollTop = log.scrollHeight;
  }
  function bubble(text, me) {
    var el = document.createElement("div");
    if (me) el.className = "me";
    log.appendChild(el);
    show(el, text);
    return el;
  }
  function toggle(on) {
    box.classList.toggle("on", on);
    open.setAttribute("aria-expanded", on);
    if (on) {
      if (!log.firstChild) bubble("Hi! I'm an AI assistant. Ask me about jackets, sizes, custom orders or shipping. For orders: https://wa.me/923375825391");
      input.focus();
    }
  }
  open.onclick = function () { toggle(!box.classList.contains("on")); };
  wrap.querySelector("#hc-head button").onclick = function () { toggle(false); };

  form.onsubmit = function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text || send.disabled) return;
    input.value = "";
    send.disabled = true;
    bubble(text, true);
    history.push({ role: "user", content: text });
    var wait = bubble("…");
    fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history.slice(-6) }) })
      .then(function (r) { return r.json(); })
      .then(function (d) { show(wait, d.reply); history.push({ role: "assistant", content: d.reply }); })
      .catch(function () { show(wait, "Connection problem. Please try again or message us: https://wa.me/923375825391"); history.pop(); })
      .then(function () { send.disabled = false; });
  };
})();
