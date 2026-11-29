const { money } = DY;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const page = document.body.dataset.page;

// The basket and orders live in this browser only (portfolio demo). A real build saves orders to the shop's database.
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const drop = (k) => { try { localStorage.removeItem(k); } catch {} };
const getPick = () => load("dy_basket", null);
const setPick = (s) => save("dy_basket", s);

function chrome() {
  const links = [["index.html#build", "Build a basket"], ["index.html#office", "Office orders"], ["index.html#delivery", "Delivery"]];
  $("#top").innerHTML = `
    <a class="skip" href="#main">Skip to content</a>
    <div class="ribbon">Portfolio demo by <a href="${DY.hire}" target="_blank" rel="noopener">dfour</a> · fictional shop, sample prices</div>
    <nav class="nav" aria-label="Main"><div class="wrap bar">
      <a class="brand" href="index.html"><span class="mark" aria-hidden="true">D</span>Dannyyabat <span>Baskets</span></a>
      <ul id="menu">${links.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join("")}<li class="m-only"><a href="owner.html">Owner's view</a></li></ul>
      <a class="owner-link" href="owner.html">${ph("clipboard-text")} Owner's view</a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Open menu">${ph("list")}</button>
    </div></nav>`;
  const btn = $(".menu-btn"), menu = $("#menu");
  const setOpen = (open) => {
    menu.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open);
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    btn.innerHTML = ph(open ? "x" : "list");
  };
  btn.addEventListener("click", () => setOpen(!menu.classList.contains("open")));
  menu.addEventListener("click", (e) => e.target.closest("a") && setOpen(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { setOpen(false); btn.focus(); } });
  const f = $("footer");
  if (f) f.innerHTML = `<div class="wrap foot">
    <div><a class="brand" href="index.html"><span class="mark" aria-hidden="true">D</span>Dannyyabat <span>Baskets</span></a><p class="tagline">Breakfast, lunch and office baskets across Accra, every day from 7am to 5pm.</p></div>
    <div><h2>Order</h2><ul><li><a href="index.html#build">Build a basket</a></li><li><a href="index.html#office">Office orders</a></li><li><a href="order.html">Your order</a></li></ul></div>
    <div><h2>This site</h2><ul><li><a href="owner.html">Owner's view</a></li><li><a href="${DY.hire}" target="_blank" rel="noopener">Want a site like this?</a></li></ul></div>
    <div class="credit"><span>Dannyyabat Baskets is a fictional shop. Prices, areas and fees are samples.</span><a href="${DY.hire}" target="_blank" rel="noopener">Site by dfour</a></div></div>`;
}

function reveal() {
  const els = $$(".rv:not(.in)");
  if (!("IntersectionObserver" in window)) return els.forEach((e) => e.classList.add("in"));
  const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach((e) => io.observe(e));
}
const bump = (el) => { if (!el) return; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); };

/* ---------- WhatsApp preview (stands in for opening wa.me on a real build) ---------- */
// <dialog> + showModal(): the page behind goes inert (focus stays inside) and Esc closes it.
function preview(text, { title = "Your order message", owner = "", onClose } = {}) {
  let d = $("#wa-preview");
  if (!d) { d = document.createElement("dialog"); d.id = "wa-preview"; d.className = "wa"; d.setAttribute("aria-labelledby", "wa-title"); document.body.append(d); }
  d.innerHTML = `<div class="wa-head"><span class="wa-ico" aria-hidden="true">${ph("whatsapp-logo", "fill")}</span>
      <div><h2 id="wa-title">${esc(title)}</h2><p>This is what the shop would receive on WhatsApp.</p></div>
      <button type="button" class="x" data-close aria-label="Close">${ph("x")}</button></div>
    <div class="wa-chat"><p class="bubble">${esc(text)}</p></div>
    <p class="wa-note">${ph("info")} This is a portfolio demo. No order was sent.</p>
    <div class="wa-acts"><a class="btn wide" href="${DY.hire}" target="_blank" rel="noopener">Want a site like this? Talk to dfour</a>
      ${owner ? `<a class="btn ghost wide" href="${owner}">See it in the owner's view</a>` : ""}</div>`;
  d.onclick = (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); };
  d.onclose = () => onClose && onClose();
  d.showModal();
  $(".wa-acts .btn", d).focus();
}

/* ---------- home: occasions, builder, zones ---------- */
function home() {
  const occ = DY.occasions.map((o) => `<span>${esc(o)}</span>`).join("");
  $("#occ").innerHTML = occ + occ.replace(/<span>/g, '<span aria-hidden="true">'); // doubled so the loop is seamless

  const s = getPick() || { basket: "", size: "s", extras: [] };
  $("#baskets").innerHTML = DY.baskets.map((b) => `<label class="bk">
      <input type="radio" name="basket" value="${b.id}" ${s.basket === b.id ? "checked" : ""}>
      <span class="pic"><img src="${b.img}" alt="${esc(b.alt)}" loading="lazy" width="800" height="1000"></span>
      <span class="chk" aria-hidden="true">${ph("check")}</span>
      <span class="body"><b>${b.name}</b><p>${b.line}</p><span class="from">From ${money(b.sizes[0].price)}</span></span></label>`).join("");
  $("#extras").innerHTML = DY.extras.map((x) => `<label class="ex">
      <input type="checkbox" name="extra" value="${x.id}" ${s.extras.includes(x.id) ? "checked" : ""}>
      <span class="pic">${x.img ? `<img src="${x.img}" alt="" loading="lazy" width="600" height="900">` : ph(x.icon, "duotone")}</span>
      <span><b>${x.name}</b><small>${x.note ? x.note + ", " : ""}${money(x.price)}</small></span>
      <span class="box" aria-hidden="true">${ph("check")}</span></label>`).join("");
  $("#zones").innerHTML = DY.zones.map((z) => `<li><span>${z.label}</span><b>${money(z.fee)}</b></li>`).join("");
  $("#quote").addEventListener("click", () => preview(`Hello ${DY.name}, I'd like a quote for an office spread.\nDate:\nNumber of people:\nArea:`, { title: "Your quote request" }));

  const paintSizes = () => {
    const b = DY.basket(s.basket);
    $("#sizes").innerHTML = b ? b.sizes.map((z) => `<label class="chip"><input type="radio" name="size" value="${z.id}" ${s.size === z.id ? "checked" : ""}>${z.label} <small>${money(z.price)}</small></label>`).join("") : "";
  };
  let heroVisible = true;
  const paint = (changed) => {
    const p = DY.price(s), bar = $("#mbar");
    $("#summary").innerHTML = p ? `<h3>Your basket</h3>
      <ul><li>${p.basket.name}, ${p.size.label.toLowerCase()}<b>${money(p.size.price)}</b></li>${p.extras.map((x) => `<li>${x.name}<b>${money(x.price)}</b></li>`).join("")}</ul>
      <div class="tot"><span>So far</span><b>${money(p.total)}</b></div>
      <a class="btn light wide" href="order.html">Continue ${ph("arrow-right")}</a>
      <p class="small">Next: who it's for, where and when. Delivery is added there.</p>`
      : `<h3>Your basket</h3><p class="empty-sum">Choose a basket to start. Extras are optional.</p>`;
    bar.hidden = !p || heroVisible;
    if (p) $("#mbar-text").textContent = `${p.basket.name.replace(" basket", "")}${p.extras.length ? " + " + p.extras.length : ""}, ${money(p.total)}`;
    if (p && changed) { bump($(".summary .tot b")); if (!heroVisible) bump(bar); }
  };
  $("#builder").addEventListener("change", (e) => {
    const { name, value } = e.target;
    if (name === "basket") { s.basket = value; s.size = "s"; paintSizes(); }
    if (name === "size") s.size = value;
    if (name === "extra") s.extras = $$('input[name="extra"]:checked').map((i) => i.value);
    setPick(s); paint(true);
  });
  $("#builder").addEventListener("submit", (e) => e.preventDefault());
  // The phone bar stays out of the way while the hero (with its own buttons) is on screen.
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; $("#mbar").hidden = heroVisible || !DY.price(s); }).observe($(".hero"));
  else heroVisible = false;
  paintSizes(); paint(false);
}

/* ---------- calendar ---------- */
function calendar(el, minDays, onPick) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const first = new Date(today); first.setDate(first.getDate() + minDays);
  const last = new Date(today); last.setDate(last.getDate() + 60);
  let picked = null, view = new Date(first.getFullYear(), first.getMonth(), 1);
  const draw = () => {
    const y = view.getFullYear(), m = view.getMonth(), lead = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
    let cells = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => `<span class="dow" aria-hidden="true">${d}</span>`).join("") + "<span></span>".repeat(lead);
    for (let i = 1; i <= n; i++) {
      const d = new Date(y, m, i), off = d < first || d > last, sel = picked && d.getTime() === picked.getTime();
      cells += `<button type="button" data-d="${i}" ${off ? "disabled" : ""} aria-pressed="${!!sel}" aria-label="${d.toDateString()}">${i}</button>`;
    }
    el.innerHTML = `<div class="cal-top"><button type="button" data-nav="-1" aria-label="Previous month" ${y === first.getFullYear() && m === first.getMonth() ? "disabled" : ""}>${ph("caret-left")}</button>
      <span aria-live="polite">${view.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</span>
      <button type="button" data-nav="1" aria-label="Next month" ${new Date(y, m + 1, 1) > last ? "disabled" : ""}>${ph("caret-right")}</button></div><div class="days">${cells}</div>`;
  };
  el.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b || b.disabled) return;
    if (b.dataset.nav) { view = new Date(view.getFullYear(), view.getMonth() + +b.dataset.nav, 1); return draw(); }
    picked = new Date(view.getFullYear(), view.getMonth(), +b.dataset.d); draw(); onPick(picked);
    el.querySelector(`[data-d="${b.dataset.d}"]`)?.focus();
  });
  draw();
}
const fmtDate = (d) => new Date(d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const hour = (h) => (h % 12 || 12) + (h < 12 ? "am" : "pm");
const phoneOk = (v) => /^(\+?233|0)[235]\d{8}$/.test(v.replace(/[\s-]/g, ""));
function setErr(id, bad) { const f = document.getElementById(id)?.closest(".field"); if (f) f.classList.toggle("bad", bad); return bad; }

function waText(o) {
  const lines = [`${o.basket}, ${o.size.toLowerCase()} - ${money(o.basketPrice)}`, ...o.extras.map((x) => `${x.name} - ${money(x.price)}`)];
  return `Hello ${DY.name}, I'd like to book a basket (${o.id}):

${lines.join("\n")}
Delivery to ${o.zoneLabel} - ${money(o.fee)}
Total: ${money(o.total)}

For: ${o.to}${o.occasion ? " (" + o.occasion + ")" : ""}${o.toPhone ? "\nTheir phone: " + o.toPhone : ""}
Where: ${o.place}, ${o.address}${o.maps ? "\n" + o.maps : ""}
When: ${fmtDate(o.date)}, ${o.slot}
Card: ${o.card ? "\"" + o.card + "\"" : "no card"}
Keep it a surprise: ${o.secret ? "yes, call me, not them" : "no"}

From: ${o.name}, ${o.phone}${o.note ? "\nNote: " + o.note : ""}`;
}

/* ---------- order: who, where, when ---------- */
function order() {
  const p = DY.price(getPick());
  $("#empty").hidden = !!p; $("#checkout").hidden = !p;
  if (!p) return;
  const s = { occasion: "", place: "Office", zone: "", date: null, slot: "" };
  $("#mine").innerHTML = `<img src="${p.basket.img}" alt="" width="800" height="1000"><div><b>${p.basket.name}</b><span>${p.size.label}${p.extras.length ? ", with " + p.extras.map((x) => x.name.toLowerCase()).join(", ") : ""}</span><a class="link" href="index.html#build">Change</a></div>`;
  $("#occasions").innerHTML = DY.occasions.map((o) => `<label class="chip"><input type="radio" name="occasion" value="${esc(o)}">${esc(o)}</label>`).join("");
  $("#zone").innerHTML = `<option value="">Choose the area</option>${DY.zones.map((z) => `<option value="${z.id}">${z.label}, ${money(z.fee)}</option>`).join("")}`;

  const slotsFor = () => { const out = []; for (let h = DY.hours[0]; h < DY.hours[1]; h++) out.push(hour(h)); return out; };
  const paintSlots = () => {
    $("#slot-wrap").hidden = !s.date;
    $("#slots").innerHTML = slotsFor().map((t) => `<label class="chip"><input type="radio" name="slot" value="${t}" ${t === s.slot ? "checked" : ""}>${t}</label>`).join("");
  };
  const fee = () => (s.zone ? DY.zone(s.zone).fee : 0);
  const paint = () => {
    $("#sum").innerHTML = `<dt>${p.basket.name}</dt><dd>${money(p.size.price)}</dd>${p.extras.map((x) => `<dt>${x.name}</dt><dd>${money(x.price)}</dd>`).join("")}<dt>Delivery</dt><dd>${s.zone ? money(fee()) : "Choose area"}</dd>`;
    $("#total").textContent = money(p.total + fee());
    $("#when-sum").textContent = s.date ? `${fmtDate(s.date)}${s.slot ? ", " + s.slot : ""}` : "";
  };
  $("#checkout").addEventListener("change", (e) => {
    const { name, value, id } = e.target;
    if (name === "occasion") s.occasion = value;
    if (name === "place") s.place = value;
    if (name === "slot") { s.slot = value; $("#slot-err").closest(".field").classList.remove("bad"); }
    if (id === "zone") { s.zone = value; setErr("zone", false); bump($("#total")); }
    paint();
  });
  const card = $("#card");
  card.addEventListener("input", () => ($("#card-count").textContent = `${card.value.length} of 160`));
  calendar($("#cal"), DY.noticeDays, (d) => { s.date = d; $("#date-err").closest(".field").classList.remove("bad"); paintSlots(); paint(); });
  ["to", "addr", "name", "phone", "to-phone"].forEach((id) => $("#" + id).addEventListener("input", () => setErr(id, false)));

  $("#send").addEventListener("click", () => {
    const v = (id) => $("#" + id).value.trim();
    const bad = (id, cond) => (setErr(id, cond) ? id : null);
    const errs = [
      bad("to", !v("to")),
      bad("to-phone", !!v("to-phone") && !phoneOk(v("to-phone"))),
      bad("addr", !v("addr")),
      bad("zone", !s.zone),
      !s.date && ($("#date-err").closest(".field").classList.add("bad"), "cal"),
      s.date && !s.slot && ($("#slot-err").closest(".field").classList.add("bad"), "slots"),
      bad("name", !v("name")),
      bad("phone", !phoneOk(v("phone"))),
    ].filter(Boolean);
    if (errs.length) { const el = document.getElementById(errs[0]); el.scrollIntoView({ behavior: "smooth", block: "center" }); (el.matches("input,select,textarea") ? el : el.querySelector("button:not([disabled]),input"))?.focus({ preventScroll: true }); return; }
    const orders = load("dy_orders", []);
    const o = { id: "DB-" + (3051 + orders.length), basket: p.basket.name, basketId: p.basket.id, size: p.size.label, basketPrice: p.size.price,
      extras: p.extras.map(({ id, name, price }) => ({ id, name, price })), zone: s.zone, zoneLabel: DY.zone(s.zone).label, fee: fee(), total: p.total + fee(),
      occasion: s.occasion, to: v("to"), toPhone: v("to-phone"), place: s.place, address: v("addr"), maps: v("maps"),
      date: s.date.toISOString(), slot: s.slot, card: v("card"), secret: $("#secret").checked,
      name: v("name"), phone: v("phone"), note: v("note"), created: new Date().toISOString(), status: "new" };
    orders.push(o); save("dy_orders", orders); drop("dy_basket");
    preview(waText(o), { owner: "owner.html#" + o.id, onClose: () => (location.href = "thanks.html?o=" + o.id) });
  });
  paintSlots(); paint();
}

/* ---------- thanks ---------- */
function thanks() {
  const o = load("dy_orders", []).find((x) => x.id === new URLSearchParams(location.search).get("o")), box = $(".done");
  if (!o) { box.innerHTML = `<h1>Order not found</h1><p class="muted">This demo keeps orders in your browser only.</p><a class="btn" href="index.html#build">Build a basket</a>`; return; }
  box.innerHTML = `<div class="big-tick">${ph("gift")}</div><h1>Order ready to send</h1><p class="num">${esc(o.id)}</p>
    <p>On a live site this message goes straight to the shop on WhatsApp. Here it stays in your browser, so you can follow it in the owner's view.</p>
    <button class="btn" type="button" id="again">${ph("whatsapp-logo")} See the message</button>
    <ul><li><span>${esc(o.basket)}, ${esc(o.size.toLowerCase())}</span><b>${money(o.basketPrice)}</b></li>${o.extras.map((x) => `<li><span>${esc(x.name)}</span><b>${money(x.price)}</b></li>`).join("")}
      <li><span>Delivery to ${esc(o.zoneLabel)}</span><b>${money(o.fee)}</b></li><li><span>Total, ${fmtDate(o.date)} at ${esc(o.slot)}</span><b>${money(o.total)}</b></li></ul>
    <p><a class="link" href="owner.html#${esc(o.id)}">See this order in the owner's view</a></p>`;
  $("#again").addEventListener("click", () => preview(waText(o), { owner: "owner.html#" + o.id }));
}

chrome();
({ home, order, thanks }[page] || (() => {}))();
reveal();
