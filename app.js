const $ = s => document.querySelector(s);
const load = (k,d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k,v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let cart = load("cart", {}), orders = load("orders", []);

function toast(msg){
  $("#toast").textContent = msg; $("#toast").style.display = "block";
  setTimeout(() => $("#toast").style.display = "none", 1800);
}
function renderMenu(){
  $("#items").innerHTML = filterMenu($("#search").value, $("#category").value).map(m => `
    <div class="card"><div class="icon">${m.icon}</div><h3>${m.name}</h3><p>${m.desc}</p>
    <div class="row"><b>₹${m.price}</b><button data-add="${m.id}">Add</button></div></div>`).join("")
    || "<p>No items found.</p>";
}
function renderCart(){
  const ids = Object.keys(cart), t = totals(cart);
  $("#count").textContent = Object.values(cart).reduce((a,b) => a+b, 0);
  $("#checkout").hidden = !ids.length;
  $("#lines").innerHTML = !ids.length ? "<p>Your cart is empty.</p>" : ids.map(id => {
    const m = MENU.find(x => x.id === Number(id));
    return `<div class="card row"><span>${m.icon} ${m.name} (₹${m.price})</span>
      <span><button data-qty="${id}" data-d="-1">−</button> ${cart[id]}
      <button data-qty="${id}" data-d="1">+</button></span></div>`;
  }).join("") + `<p>Subtotal ₹${t.subtotal}<br>GST (5%) ₹${t.tax}<br>Delivery ₹${t.delivery}<br><b>Total ₹${t.total}</b></p>`;
}
function orderCard(o, admin){
  const items = Object.entries(o.items).map(([id,q]) => `${MENU.find(m => m.id === Number(id)).name} × ${q}`).join(", ");
  return `<div class="card"><b>Order #${o.id}</b> — ${o.status}<p>${items}<br>₹${o.total} · ${esc(o.payment)} · ${esc(o.date)}</p>
    ${admin ? `<p>${esc(o.name)}, ${esc(o.phone)}, ${esc(o.address)}</p>
    ${o.status !== "Delivered" ? `<button data-advance="${o.id}">Mark: ${nextStatus(o.status)}</button>` : ""}` : ""}</div>`;
}
function renderOrders(){
  $("#orders").innerHTML = "<h2>My Orders</h2>" + (orders.map(o => orderCard(o,false)).join("") || "<p>No orders yet.</p>");
  const sales = orders.reduce((s,o) => s + o.total, 0);
  $("#admin").innerHTML = `<h2>Admin</h2><p>Orders: ${orders.length} · Sales: ₹${sales}</p>` + orders.map(o => orderCard(o,true)).join("");
}
function renderAll(){ renderCart(); renderOrders(); }
function show(view){
  document.querySelectorAll("main section").forEach(s => s.hidden = s.id !== view);
  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("active", b.dataset.view === view));
}

document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (d.view) show(d.view);
  if (d.add) { cart = changeQty(cart, d.add, 1); save("cart", cart); renderCart(); toast("Added to cart"); }
  if (d.qty) { cart = changeQty(cart, d.qty, Number(d.d)); save("cart", cart); renderCart(); }
  if (d.advance) {
    const o = orders.find(x => x.id === Number(d.advance));
    o.status = nextStatus(o.status); save("orders", orders); renderOrders();
  }
});
$("#checkout").addEventListener("submit", e => {
  e.preventDefault();
  if (!Object.keys(cart).length) return;
  const info = Object.fromEntries(new FormData(e.target));
  orders.unshift({...info, id: Date.now() % 1000000, items: cart, total: totals(cart).total,
    status: STATUSES[0], date: new Date().toLocaleString()});
  cart = {}; save("cart", cart); save("orders", orders);
  e.target.reset(); renderAll(); show("orders"); toast("Order placed. Arigatou!");
});
$("#category").innerHTML = ["All", ...new Set(MENU.map(m => m.cat))].map(c => `<option>${c}</option>`).join("");
$("#search").addEventListener("input", renderMenu);
$("#category").addEventListener("change", renderMenu);
renderMenu(); renderAll();
