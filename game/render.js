/* Thistlebrook Farm — render.js: turns the game state into the page.
   One job: draw. It never changes the rules. */
let logTimer = null;

function el(id) { return document.getElementById(id); }

function renderAll(state) {
  renderTopbar(state);
  renderCalendar(state);
  renderCan(state);
  renderSeeds(state);
  renderBasket(state);
  renderBeds(state);
  renderMarket(state);
  renderSeasons(state);
  renderTools(state);
}

function renderTopbar(state) {
  const info = seasonForDay(state.day);
  el('day-num').textContent = state.day;
  el('season-name').textContent = info.season.name;
  el('season-icon').textContent = info.season.icon;
  el('coins').textContent = state.coins;
  el('goal-fill').style.width = Math.min(100, (state.coins / 300) * 100) + '%';
  el('goal-text').textContent = state.coins + ' / 300';
  el('stream-water').textContent = state.streamWater;
  el('duck-count').textContent = state.ducks;
  el('weather-line').textContent = weatherText(state.weather);
  document.body.className = 'weather-' + state.weather + ' season-' + info.season.name.toLowerCase();
}

function renderCalendar(state) {
  const info = seasonForDay(state.day);
  const cal = el('calendar');
  cal.innerHTML = '';
  for (let d = 1; d <= 28; d++) {
    const cell = document.createElement('span');
    cell.className = 'cal-day' + (d === info.dayInSeason ? ' today' : '') + (d < info.dayInSeason ? ' past' : '');
    cell.textContent = d;
    cell.title = info.season.name + ' day ' + d;
    cal.appendChild(cell);
  }
  const label = document.createElement('span');
  label.className = 'cal-label';
  label.textContent = info.season.name + ' · day ' + info.dayInSeason + ' of 28';
  cal.appendChild(label);
}

function renderCan(state) {
  el('can-fill').style.width = (state.canWater / CAN_MAX) * 100 + '%';
  el('can-text').textContent = 'Water in can: ' + state.canWater + ' / ' + CAN_MAX + ' — click a bed to water it';
  el('rain-text').textContent = state.weather === 'rain'
    ? '🌧️ Rain today — every bed soaked for free!'
    : 'Rain soaks every bed for free.';
}

function renderSeeds(state) {
  const list = el('seed-list');
  list.innerHTML = '';
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const btn = document.createElement('button');
    btn.className = 'seed-btn' + (state.selectedCrop === id && state.tool === 'seed' ? ' selected' : '');
    const fav = crop.favSeason === seasonForDay(state.day).season.name;
    btn.innerHTML = '<span class="seed-icon">' + crop.icon + '</span>' +
      '<span class="seed-name">' + crop.name + (fav ? ' ★' : '') + '</span>' +
      '<span class="seed-meta">' + crop.blurb + '</span>' +
      '<span class="seed-price">🌱 ' + crop.seedCost + 'c · sells ' + crop.sell + 'c' + (fav ? ' · 1.5× now!' : '') + '</span>';
    btn.onclick = () => { state.tool = 'seed'; state.selectedCrop = id; ensureAudio(); soundPlant(); renderAll(state); };
    list.appendChild(btn);
  }
  el('pouch-count').textContent = '— click a seed, then a bed';
}

function renderBasket(state) {
  const list = el('basket-list');
  const entries = Object.keys(state.basket).filter(id => state.basket[id] > 0);
  if (entries.length === 0 && !(state.jam > 0)) {
    list.innerHTML = '<div class="empty-note">Empty — harvest ripe crops with the basket.</div>';
  } else {
    list.innerHTML = '';
    for (const id of entries) {
      const row = document.createElement('div');
      row.className = 'basket-row';
      row.innerHTML = '<span>' + CROPS[id].icon + ' ' + CROPS[id].name + ' × ' + state.basket[id] + '</span><span>' + (state.basket[id] * CROPS[id].sell) + 'c</span>';
      list.appendChild(row);
    }
    if (state.jam > 0) {
      const row = document.createElement('div');
      row.className = 'basket-row jam-row';
      row.innerHTML = '<span>🍓 Thistleberry jam × ' + state.jam + '</span><span>' + (state.jam * JAM_VALUE) + 'c</span>';
      list.appendChild(row);
    }
  }
  el('basket-value').textContent = basketValue(state);
  el('berry-count').textContent = state.basket.thistleberry || 0;
  el('jam-count').textContent = state.jam || 0;
}

function renderBeds(state) {
  const wrap = el('beds');
  wrap.innerHTML = '';
  const info = seasonForDay(state.day);
  state.beds.forEach((bed, i) => {
    const div = document.createElement('div');
    div.className = 'bed' + (bed.crop ? ' planted' : ' empty') + (bed.moisture > 0 ? ' wet' : ' dry') + (bed.pest ? ' pest' : '');
    if (bed.crop) {
      const crop = CROPS[bed.crop];
      const ripe = bed.progress >= 1;
      div.classList.add(ripe ? 'ripe' : 'growing');
      const fav = crop.favSeason === info.season.name;
      div.innerHTML =
        '<div class="bed-top"><span class="bed-num">Bed ' + (i + 1) + '</span>' +
        (bed.pest ? '<span class="pest-tag">🐛 pests!</span>' : '') +
        (fav ? '<span class="fav-tag">★ ' + crop.favSeason + '</span>' : '') + '</div>' +
        '<div class="plant">' + cropStageIcon(crop, bed.progress) + '</div>' +
        '<div class="bed-name">' + crop.icon + ' ' + crop.name + '</div>' +
        '<div class="bed-stage">' + (ripe ? '✨ RIPE! — harvest!' : cropStageLabel(crop, bed.progress) + ' · ' + daysLeftFor(bed, info.season.name) + 'd left') + '</div>' +
        '<div class="moist"><div class="moist-fill" style="width:' + (bed.moisture / 3 * 100) + '%"></div></div>' +
        '<div class="bed-moist">' + (bed.moisture > 0 ? '💧 watered' : '🏜️ thirsty — water me!') + '</div>';
    } else {
      div.innerHTML =
        '<div class="bed-top"><span class="bed-num">Bed ' + (i + 1) + '</span></div>' +
        '<div class="plant empty-plant">🟫</div>' +
        '<div class="bed-name">Empty bed</div>' +
        '<div class="bed-stage">Click with a seed to plant</div>' +
        '<div class="moist"><div class="moist-fill" style="width:' + (bed.moisture / 3 * 100) + '%"></div></div>' +
        '<div class="bed-moist">' + (bed.moisture > 0 ? '💧 damp soil' : 'dry soil') + '</div>';
    }
    div.onclick = () => window.thistlebrookBedClick(i);
    wrap.appendChild(div);
  });
}

function renderMarket(state) {
  const badge = el('market-day-badge');
  badge.textContent = isMarketDay(state.day) ? '🎉 MARKET DAY!' : '';
  el('market-countdown').textContent = isMarketDay(state.day)
    ? 'Market day is TODAY — fill orders for bonus coins!'
    : 'Next market day: Day ' + (state.day + (MARKET_EVERY - (state.day % MARKET_EVERY))) + ' (every 7th day)';
  const list = el('order-list');
  list.innerHTML = '';
  state.orders.forEach((order, i) => {
    const crop = CROPS[order.crop];
    const have = state.basket[order.crop] || 0;
    const row = document.createElement('div');
    row.className = 'order-row' + (order.done ? ' done' : '');
    row.innerHTML = '<span>' + crop.icon + ' ' + order.qty + '× ' + crop.name + ' <b>+' + (order.qty * crop.sell + order.bonus) + 'c</b></span>' +
      (order.done ? '<span class="order-done">✓ filled</span>'
        : '<button class="order-btn" ' + (have >= order.qty ? '' : 'disabled') + ' data-order="' + i + '">Fill (' + have + '/' + order.qty + ')</button>');
    list.appendChild(row);
  });
  list.querySelectorAll('.order-btn').forEach(btn => {
    btn.onclick = () => window.thistlebrookFillOrder(parseInt(btn.dataset.order, 10));
  });
}

function renderSeasons(state) {
  const info = seasonForDay(state.day);
  const list = el('season-list');
  list.innerHTML = '';
  SEASONS.forEach((s, i) => {
    const row = document.createElement('div');
    row.className = 'season-row' + (i === info.index ? ' current' : '') + (i < info.index ? ' past-season' : '');
    row.innerHTML = '<span>' + s.icon + ' ' + s.name + '</span><span>' + (i === info.index ? '← now · day ' + info.dayInSeason + '/28' : 'days ' + (i * 28 + 1) + '–' + ((i + 1) * 28)) + '</span>';
    list.appendChild(row);
  });
}

function renderTools(state) {
  document.querySelectorAll('.tool-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tool === state.tool);
  });
  const names = { can: 'Watering Can', seed: 'Seeds', basket: 'Harvest Basket', shovel: 'Shovel' };
  el('tool-name').textContent = names[state.tool] || state.tool;
}

function showLog(state, text) {
  state.log = text;
  el('log').textContent = text;
}
