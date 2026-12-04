const assert = require("assert");
const L = require("./logic.js");
const cases = [
  ["Empty cart total is 0", () => assert.strictEqual(L.totals({}).total, 0)],
  ["Delivery fee under 800", () => assert.deepStrictEqual(L.totals({1:1}), {subtotal:220,tax:11,delivery:50,total:281})],
  ["Free delivery from 800", () => assert.strictEqual(L.totals({7:3}).delivery, 0)],
  ["Quantity zero removes item", () => assert.deepStrictEqual(L.changeQty({1:1}, 1, -1), {})],
  ["Quantity capped at 20", () => assert.strictEqual(L.changeQty({1:20}, 1, 1)[1], 20)],
  ["Search ignores case", () => assert.strictEqual(L.filterMenu("MISO", "All").length, 1)],
  ["Category filter", () => assert.strictEqual(L.filterMenu("", "Vegetarian").length, 2)],
  ["Status stops at Delivered", () => assert.strictEqual(L.nextStatus("Delivered"), "Delivered")]
];
for (const [name, fn] of cases) { fn(); console.log("PASS", name); }
