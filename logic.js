// Pure business logic (no page access), so it can be tested with Node.
const MENU = [
  {id:1,name:"Salmon Nigiri",cat:"Nigiri",price:220,icon:"🍣",desc:"2 pieces, fresh salmon on rice"},
  {id:2,name:"Tuna Nigiri",cat:"Nigiri",price:240,icon:"🍣",desc:"2 pieces, tuna on rice"},
  {id:3,name:"Ebi Nigiri",cat:"Nigiri",price:200,icon:"🍤",desc:"2 pieces, cooked prawn"},
  {id:4,name:"California Roll",cat:"Maki",price:320,icon:"🍥",desc:"8 pieces, crab stick and avocado"},
  {id:5,name:"Kappa Maki",cat:"Vegetarian",price:180,icon:"🥒",desc:"6 pieces, cucumber roll"},
  {id:6,name:"Avocado Maki",cat:"Vegetarian",price:230,icon:"🥑",desc:"6 pieces, avocado roll"},
  {id:7,name:"Salmon Sashimi",cat:"Sashimi",price:380,icon:"🐟",desc:"5 slices"},
  {id:8,name:"Miso Soup",cat:"Sides",price:120,icon:"🍜",desc:"Tofu and wakame"},
  {id:9,name:"Matcha Tea",cat:"Drinks",price:100,icon:"🍵",desc:"Hot green tea"}
];
const STATUSES = ["Placed","Preparing","Out for delivery","Delivered"];
const DELIVERY = 50, FREE_ABOVE = 800, TAX = 0.05;

function totals(cart){
  const subtotal = Object.entries(cart).reduce((sum,[id,qty]) =>
    sum + MENU.find(m => m.id === Number(id)).price * qty, 0);
  const tax = Math.round(subtotal * TAX);
  const delivery = subtotal === 0 || subtotal >= FREE_ABOVE ? 0 : DELIVERY;
  return {subtotal, tax, delivery, total: subtotal + tax + delivery};
}
function changeQty(cart, id, delta){
  const next = {...cart};
  next[id] = Math.min(20, (next[id] || 0) + delta);
  if (next[id] <= 0) delete next[id];
  return next;
}
function filterMenu(query, cat){
  return MENU.filter(m => (cat === "All" || m.cat === cat) &&
    m.name.toLowerCase().includes(query.trim().toLowerCase()));
}
function nextStatus(s){
  return STATUSES[Math.min(STATUSES.indexOf(s) + 1, STATUSES.length - 1)];
}
if (typeof module !== "undefined") module.exports = {MENU, STATUSES, totals, changeQty, filterMenu, nextStatus};
