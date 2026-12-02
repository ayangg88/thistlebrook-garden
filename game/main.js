/* Thistlebrook Farm — main.js: game state, input, the day cycle, and
   the ?shot= staging that sets up each screenshot scene. */
function newGameState() {
  return {
    day: 1,
    coins: 48,
    canWater: 6,
    streamWater: 6,
    ducks: 3,
    weather: 'sun',
    tool: 'can',
    selectedCrop: 'sage',
    beds: makeBeds(),
    basket: {},
    jam: 0,
    orders: makeOrders(),
    log: 'Welcome to Thistlebrook! Plant seeds, keep the soil wet, harvest ripe crops.',
    won: false,
    over: false,
  };
}

let state = newGameState();

/* Click a bed with the current tool in hand. */
function bedClick(index) {
  if (state.over) return;
  ensureAudio();
  const bed = state.beds[index];
  if (state.tool === 'seed') {
    if (!bed.crop) {
      if (state.coins < CROPS[state.selectedCrop].seedCost) { showLog(state, 'Not enough coins for ' + CROPS[state.selectedCrop].name + ' seeds!'); soundError(); renderAll(state); return; }
      plantSeed(state, index, state.selectedCrop);
      soundPlant();
      showLog(state, 'Planted ' + CROPS[state.selectedCrop].name + ' in bed ' + (index + 1) + ' — water it so it grows!');
    } else { showLog(state, 'Bed ' + (index + 1) + ' is already planted.'); soundError(); }
  } else if (state.tool === 'can') {
    if (!bed.crop) { showLog(state, 'Nothing to water in bed ' + (index + 1) + ' — plant a seed first.'); soundError(); }
    else if (waterBed(state, index)) { soundWater(); showLog(state, 'Watered the ' + CROPS[bed.crop].name + ' in bed ' + (index + 1) + '. 💧'); }
    else { showLog(state, 'The can is empty! End the day — the wheel refills it.'); soundError(); }
  } else if (state.tool === 'basket') {
    const got = harvestBed(state, index);
    if (got) { soundHarvest(); showLog(state, 'Harvested a ' + CROPS[got].name + '! Into the basket it goes. 🧺'); }
    else { showLog(state, bed.crop ? 'Not ripe yet — give it a few more days.' : 'Nothing to harvest in bed ' + (index + 1) + '.'); soundError(); }
  } else if (state.tool === 'shovel') {
    if (clearBed(state, index)) { soundPlant(); showLog(state, 'Cleared bed ' + (index + 1) + '. Fresh soil, ready to plant.'); }
    else { showLog(state, 'Bed ' + (index + 1) + ' is already empty.'); soundError(); }
  }
  renderAll(state);
}

/* End the day: crops grow, pests and ducks act, the wheel refills the
   can, new weather rolls in, and market orders refresh on market day. */
function endDay() {
  if (state.over) return;
  const info = seasonForDay(state.day);
  const events = overnightSoil(state, info.season.name);
  state.day += 1;
  if (state.day > TOTAL_DAYS) { state.over = true; finishYear(); renderAll(state); return; }
  const next = seasonForDay(state.day);
  state.weather = rollWeather(next.season.name);
  morningWater(state, state.weather);
  if (isMarketDay(state.day)) state.orders = makeOrders();
  if (state.day === 29 || state.day === 57 || state.day === 85) {
    showLog(state, '🍂 A new season begins: ' + next.season.name + '! Crops that love it grow 1.5× faster.');
  } else if (events.length) {
    showLog(state, events[events.length - 1] + (state.weather === 'rain' ? ' 🌧️ Rain soaked every bed!' : ''));
  } else if (state.weather === 'rain') {
    showLog(state, '🌧️ Rainy morning — every bed soaked for free, can refilled!');
  } else {
    showLog(state, 'Day ' + state.day + ' dawns in ' + next.season.name + '. The wheel turned: +3 💧.');
  }
  soundDawn();
  renderAll(state);
}

function finishYear() {
  if (state.coins >= 300) {
    state.won = true;
    showLog(state, '🏆 You did it! ' + state.coins + ' coins — Thistlebrook thrives. A golden year!');
  } else {
    showLog(state, 'The year ends at ' + state.coins + ' coins — short of 300. The garden will try again next spring. (R to restart)');
  }
}

function restart() {
  state = newGameState();
  applyShot(new URLSearchParams(window.location.search).get('shot'));
  renderAll(state);
}

/* ---- Screenshot staging: ?shot=cover|play|harvest|shop ---- */
function setBed(i, cropId, progress, moisture, pest) {
  state.beds[i] = { crop: cropId, progress, moisture, pest: !!pest, ripeNoted: progress >= 1 };
}

function applyShot(shot) {
  if (!shot) return;
  if (shot === 'play') {
    // Early planting: Day 3, spring, a few sprouts, can in hand.
    state.day = 3; state.coins = 36; state.weather = 'sun';
    setBed(0, 'sage', 0.2, 2, false);
    setBed(1, 'sage', 0.1, 2, false);
    setBed(4, 'thistleberry', 0.05, 3, false);
    setBed(5, 'carrot', 0.12, 1, false);
    state.tool = 'seed'; state.selectedCrop = 'thistleberry';
    state.orders = [{ crop: 'sage', qty: 2, bonus: 6, done: false }, { crop: 'carrot', qty: 1, bonus: 10, done: false }, { crop: 'sunflower', qty: 1, bonus: 14, done: false }];
    showLog(state, 'Day 3 — plant Thistleberries now: they love the coming Summer and grow 1.5×!');
  } else if (shot === 'harvest') {
    // Ripe harvest morning: Day 20, basket full, several RIPE beds.
    state.day = 20; state.coins = 96; state.weather = 'sun';
    setBed(0, 'sage', 1, 2, false);
    setBed(1, 'thistleberry', 1, 2, false);
    setBed(2, 'carrot', 1, 1, false);
    setBed(3, 'sunflower', 0.8, 2, false);
    setBed(4, 'thistleberry', 1, 3, false);
    setBed(5, 'sage', 0.55, 2, false);
    setBed(6, 'pumpkin', 0.45, 3, false);
    setBed(7, 'carrot', 0.7, 1, true);
    setBed(8, 'lavender', 0.3, 2, false);
    setBed(9, 'sunflower', 1, 2, false);
    state.basket = { sage: 2, thistleberry: 4, carrot: 1 };
    state.jam = 1;
    state.tool = 'basket';
    state.orders = [{ crop: 'thistleberry', qty: 2, bonus: 10, done: false }, { crop: 'sage', qty: 2, bonus: 6, done: false }, { crop: 'carrot', qty: 1, bonus: 14, done: false }];
    showLog(state, '✨ Five beds are RIPE! Harvest with the basket, then sell — or fill the market orders!');
  } else if (shot === 'shop') {
    // Market day: Day 28, last day of Spring, orders to fill, jam ready.
    state.day = 28; state.coins = 132; state.weather = 'sun';
    setBed(0, 'sage', 1, 2, false);
    setBed(1, 'thistleberry', 0.9, 3, false);
    setBed(2, 'carrot', 0.6, 2, false);
    setBed(3, 'sunflower', 0.75, 2, false);
    setBed(4, 'pumpkin', 0.35, 3, false);
    setBed(5, 'lavender', 0.5, 1, false);
    setBed(6, 'thistleberry', 1, 2, false);
    setBed(7, 'sage', 0.4, 2, false);
    state.basket = { sage: 3, thistleberry: 5, carrot: 2 };
    state.jam = 2;
    state.tool = 'basket';
    state.orders = [{ crop: 'thistleberry', qty: 3, bonus: 14, done: false }, { crop: 'sage', qty: 2, bonus: 6, done: false }, { crop: 'carrot', qty: 2, bonus: 10, done: false }];
    showLog(state, '🎉 MARKET DAY! Fill the three orders for bonus coins — and make jam from those berries!');
  } else {
    // Cover: mid-game Summer, Day 34 — crops at every stage, full UI.
    state.day = 34; state.coins = 148; state.weather = 'sun';
    setBed(0, 'sage', 1, 2, false);
    setBed(1, 'thistleberry', 1, 3, false);
    setBed(2, 'carrot', 0.85, 2, false);
    setBed(3, 'sunflower', 1, 2, false);
    setBed(4, 'pumpkin', 0.5, 3, false);
    setBed(5, 'lavender', 0.65, 1, false);
    setBed(6, 'thistleberry', 0.25, 3, false);
    setBed(7, 'sage', 0.45, 2, true);
    setBed(8, 'carrot', 0.15, 2, false);
    setBed(9, 'sunflower', 0.6, 2, false);
    setBed(10, 'pumpkin', 0.2, 3, false);
    setBed(11, 'lavender', 1, 2, false);
    state.basket = { sage: 2, thistleberry: 3, carrot: 2, sunflower: 1 };
    state.jam = 1;
    state.tool = 'can';
    state.orders = [{ crop: 'thistleberry', qty: 2, bonus: 10, done: false }, { crop: 'sunflower', qty: 1, bonus: 14, done: false }, { crop: 'sage', qty: 2, bonus: 6, done: true }];
    showLog(state, '☀️ Summer, Day 34 — Thistleberries & Sunflowers love this season (1.5× growth)! Water the thirsty beds, harvest the ripe ones.');
  }
  morningWater(state, state.weather);
}

/* ---- Wiring ---- */
window.thistlebrookBedClick = bedClick;
window.thistlebrookFillOrder = function (i) {
  const earned = fillOrder(state, i);
  if (earned > 0) { soundCoins(); showLog(state, 'Order filled! +' + earned + ' coins. Thank you for shopping at Thistlebrook Market! 🧺'); }
  else { soundError(); showLog(state, 'Not enough of that crop in the basket yet.'); }
  renderAll(state);
};

window.addEventListener('DOMContentLoaded', () => {
  applyShot(new URLSearchParams(window.location.search).get('shot'));
  renderAll(state);
  document.querySelectorAll('.tool-btn').forEach(btn => {
    btn.onclick = () => { state.tool = btn.dataset.tool; ensureAudio(); renderAll(state); };
  });
  el('sell-btn').onclick = () => {
    const earned = sellBasket(state);
    if (earned > 0) { soundCoins(); showLog(state, 'Sold the basket for ' + earned + ' coins! 🪙'); }
    else { soundError(); showLog(state, 'The basket is empty — harvest something first.'); }
    renderAll(state);
  };
  el('jam-btn').onclick = () => {
    if (makeJam(state)) { soundCoins(); showLog(state, '🍓 Jam made! One jar of Thistleberry jam — worth 45 coins.'); }
    else { soundError(); showLog(state, 'Need 3 Thistleberries in the basket to make jam.'); }
    renderAll(state);
  };
  el('end-day-btn').onclick = () => endDay();
  document.addEventListener('keydown', (e) => {
    if (e.key === '1') { state.tool = 'can'; renderAll(state); }
    else if (e.key === '2') { state.tool = 'seed'; renderAll(state); }
    else if (e.key === '3') { state.tool = 'basket'; renderAll(state); }
    else if (e.key === '4') { state.tool = 'shovel'; renderAll(state); }
    else if (e.key === ' ') { e.preventDefault(); endDay(); }
    else if (e.key === 's' || e.key === 'S') { el('sell-btn').click(); }
    else if (e.key === 'j' || e.key === 'J') { el('jam-btn').click(); }
    else if (e.key === 'r' || e.key === 'R') { restart(); }
  });
});
