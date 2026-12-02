/* Thistlebrook Farm — the farmers' market and the jam pot.
   Market day comes every 7th day with three special orders that pay
   a bonus; jam turns cheap berries into the dearest jar in the garden. */
const JAM_BERRIES = 3;
const JAM_VALUE = 45;
const MARKET_EVERY = 7;

function isMarketDay(day) { return day % MARKET_EVERY === 0; }

/* Three fresh orders: a crop, a quantity, and a bonus over the sell price. */
function makeOrders() {
  const ids = CROP_ORDER.slice().sort(() => Math.random() - 0.5).slice(0, 3);
  return ids.map((id, i) => ({
    crop: id,
    qty: 1 + (i % 2),
    bonus: 6 + i * 4,
    done: false,
  }));
}

/* Basket value if everything were sold at plain prices (jam included). */
function basketValue(state) {
  let total = 0;
  for (const id in state.basket) total += (state.basket[id] || 0) * CROPS[id].sell;
  total += (state.jam || 0) * JAM_VALUE;
  return total;
}

/* Sell the whole basket. Returns coins earned. */
function sellBasket(state) {
  const value = basketValue(state);
  if (value <= 0) return 0;
  state.coins += value;
  state.basket = {};
  state.jam = 0;
  return value;
}

/* Fill one market order from the basket. Returns coins earned or 0. */
function fillOrder(state, orderIndex) {
  const order = state.orders[orderIndex];
  if (!order || order.done) return 0;
  if ((state.basket[order.crop] || 0) < order.qty) return 0;
  state.basket[order.crop] -= order.qty;
  const earned = order.qty * CROPS[order.crop].sell + order.bonus;
  state.coins += earned;
  order.done = true;
  return earned;
}

/* Turn 3 Thistleberries into 1 jar of jam. Returns true when it worked. */
function makeJam(state) {
  if ((state.basket.thistleberry || 0) < JAM_BERRIES) return false;
  state.basket.thistleberry -= JAM_BERRIES;
  state.jam = (state.jam || 0) + 1;
  return true;
}
