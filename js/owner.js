const { money } = DY;
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const drop = (k) => { try { localStorage.removeItem(k); } catch {} };
const flow = { new: ["Confirmed", "confirmed"], confirmed: ["Out for delivery", "out"], out: ["Delivered", "done"] };
const label = { new: "New", confirmed: "Confirmed", out: "Out for delivery", done: "Delivered" };
const day0 = new Date(); day0.setHours(0, 0, 0, 0);
const dayKey = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return Math.round((x - day0) / 864e5); };
const dayName = (n, d) => n === 0 ? "Today" : n === 1 ? "Tomorrow" : new Date(d).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" });
const slotNum = (s) => { const h = parseInt(s, 10); return /pm/.test(s) && h !== 12 ? h + 12 : h; };

// Sample orders (made-up customers, placeholder numbers), placed relative to today so the board always looks alive.
function samples() {
  const at = (days) => { const d = new Date(day0); d.setDate(d.getDate() + days); return d.toISOString(); };
  const mk = (id, days, slot, basketId, sizeIx, extraIds, zone, rest) => {
    const b = DY.basket(basketId), size = b.sizes[sizeIx], extras = extraIds.map(DY.extra).map(({ id, name, price }) => ({ id, name, price })), fee = DY.zone(zone).fee;
    return { id, sample: true, basket: b.name, basketId, size: size.label, basketPrice: size.price, extras, zone, zoneLabel: DY.zone(zone).label, fee,
      total: size.price + extras.reduce((a, x) => a + x.price, 0) + fee, date: at(days), slot, ...rest };
  };
  return [
    mk("DB-3047", 0, "8am", "breakfast", 1, ["balloons", "tags"], "airport", { status: "out", occasion: "Work anniversary", to: "Efua Quaye", toPhone: "020 000 0141", place: "Office", address: "Second floor, glass building opposite the petrol station, Dzorwulu", card: "Five years! From the whole design team.", secret: true, name: "Kojo Ansah", phone: "020 000 0117" }),
    mk("DB-3048", 0, "10am", "office", 0, ["flowers"], "osu", { status: "confirmed", occasion: "Thank you", to: "Mrs Tetteh and team", place: "Office", address: "Oxford Street, Osu, above the pharmacy", card: "Thank you for a great quarter.", secret: true, name: "Adwoa Boakye", phone: "020 000 0123" }),
    mk("DB-3049", 0, "1pm", "lunch", 0, ["cake"], "madina", { status: "new", occasion: "Birthday", to: "Selorm Agbeko", toPhone: "020 000 0158", place: "Home", address: "Adenta, house behind the community school", card: "", secret: false, name: "Mawuli Agbeko", phone: "020 000 0162" }),
    mk("DB-3050", 1, "7am", "breakfast", 0, ["flowers"], "spintex", { status: "new", occasion: "New baby", to: "Dede Ofori", place: "Home", address: "Spintex Road, Baatsona, green gate after the bakery", card: "Welcome to the world, little one.", secret: true, name: "Nii Armah", phone: "020 000 0179" }),
  ];
}
let orders = load("dy_owner", null);
if (!orders) { orders = samples(); save("dy_owner", orders); }
const placed = load("dy_orders", []).filter((o) => !orders.some((x) => x.id === o.id));
if (placed.length) { orders.push(...placed); save("dy_owner", orders); }

let tab = "todo";
const tabs = { todo: ["To do", (o) => o.status !== "done"], today: ["Today", (o) => dayKey(o.date) === 0], done: ["Delivered", (o) => o.status === "done"] };

function render() {
  const live = orders.filter((o) => dayKey(o.date) >= 0 || o.status !== "done");
  $("#tabs").innerHTML = Object.entries(tabs).map(([k, [t, f]]) => `<button role="tab" aria-selected="${k === tab}" data-t="${k}">${t}<span class="n">${live.filter(f).length}</span></button>`).join("");
  const list = live.filter(tabs[tab][1]).sort((a, b) => dayKey(a.date) - dayKey(b.date) || slotNum(a.slot) - slotNum(b.slot));
  const today = live.filter((o) => dayKey(o.date) === 0);
  $("#head-sub").textContent = `${today.length} today, ${money(today.reduce((a, o) => a + o.total, 0))} in orders.`;
  const days = [...new Set(list.map((o) => dayKey(o.date)))];
  $("#list").innerHTML = list.length ? days.map((d) => { const os = list.filter((o) => dayKey(o.date) === d); return `<section class="day"><h2 class="${d === 0 ? "today" : ""}">${dayName(d, os[0].date)}</h2>${os.map(row).join("")}</section>`; }).join("")
    : `<p class="empty-state">Nothing here. New orders land in "To do".</p>`;
  // Prep list: what to pack and arrange for today.
  const count = (arr) => arr.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {});
  const bk = count(today.map((o) => `${o.basket}, ${o.size.toLowerCase()}`));
  const ex = count(today.flatMap((o) => o.extras.map((x) => x.name)));
  const li = (m) => `<ul>${Object.entries(m).map(([k, n]) => `<li><span>${esc(k)}</span><b>x ${n}</b></li>`).join("")}</ul>`;
  $("#prep").innerHTML = `<h2>Today's prep</h2>
    <div class="grp">${Object.keys(bk).length ? li(bk) : `<p class="none">No baskets today.</p>`}</div>
    <div class="grp"><h2>Extras to arrange</h2>${Object.keys(ex).length ? li(ex) : `<p class="none">None today.</p>`}</div>`;
  const h = decodeURIComponent(location.hash.slice(1)), el = h && document.getElementById(h);
  if (el) { el.classList.add("flash"); el.scrollIntoView({ block: "center" }); history.replaceState(null, "", location.pathname); }
}

function row(o) {
  const next = flow[o.status];
  return `<article class="row" id="${esc(o.id)}">
    <div class="when"><b>${esc(o.slot)}</b><span>${esc(o.zoneLabel.split(",")[0])}</span></div>
    <div class="what"><h3>${esc(o.to)}${o.occasion ? `, ${esc(o.occasion.toLowerCase())}` : ""}<span class="id">${esc(o.id)}${o.sample ? " sample" : ""}</span></h3>
      <p>${esc(o.basket)}, ${esc(o.size.toLowerCase())}${o.extras.length ? " + " + o.extras.map((x) => esc(x.name.toLowerCase())).join(", ") : ""}</p>
      <p>${esc(o.place)}: ${esc(o.address)}</p>
      ${o.card ? `<p class="card">"${esc(o.card)}"</p>` : ""}
      <div class="pills">${o.secret ? `<span class="pill secret">${ph("eye-slash")} Surprise: call the sender</span>` : ""}${o.toPhone ? `<span class="pill">${ph("phone")} ${esc(o.to.split(" ")[0])} ${esc(o.toPhone)}</span>` : ""}</div>
      <div class="who"><span>From ${esc(o.name)}</span><span>${ph("phone")} ${esc(o.phone)}</span></div></div>
    <div class="act"><span class="sum">${money(o.total)}</span><span class="badge ${o.status}">${label[o.status]}</span>
      ${next ? `<span class="go-wrap"><button class="tbtn go" data-id="${esc(o.id)}" data-to="${next[1]}" type="button">Mark ${next[0].toLowerCase()}</button></span>` : ""}</div>
  </article>`;
}

document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-t]"); if (t) { tab = t.dataset.t; return render(); }
  const b = e.target.closest("[data-to]");
  if (b) { const o = orders.find((x) => x.id === b.dataset.id); o.status = b.dataset.to; save("dy_owner", orders); render(); document.getElementById(o.id)?.querySelector("button,.badge")?.focus?.(); }
  if (e.target.closest("#reset")) { drop("dy_owner"); drop("dy_orders"); location.reload(); }
});
render();
