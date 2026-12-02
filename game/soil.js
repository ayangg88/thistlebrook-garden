/* Thistlebrook Farm — the soil: 12 beds, moisture that carries between
   days, and pests that the ducks keep down. */
const BED_COUNT = 12;

function makeEmptyBed() {
  return { crop: null, progress: 0, moisture: 0, pest: false };
}

function makeBeds() {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i++) beds.push(makeEmptyBed());
  return beds;
}

/* Plant a seed in an empty bed. Returns true when it took. */
function plantSeed(state, bedIndex, cropId) {
  const bed = state.beds[bedIndex];
  if (!bed || bed.crop) return false;
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) return false;
  state.coins -= crop.seedCost;
  bed.crop = cropId;
  bed.progress = 0;
  bed.moisture = Math.max(bed.moisture, 1);
  bed.pest = false;
  return true;
}

/* Water a bed: costs 1 from the can, soaks the soil for 3 days. */
function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop || state.canWater <= 0) return false;
  state.canWater -= 1;
  bed.moisture = 3;
  return true;
}

/* Harvest a ripe bed into the basket. */
function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop || bed.progress < 1) return null;
  const cropId = bed.crop;
  state.basket[cropId] = (state.basket[cropId] || 0) + 1;
  state.beds[bedIndex] = makeEmptyBed();
  state.beds[bedIndex].moisture = 1; // worked soil keeps a little damp
  return cropId;
}

/* Clear a bed with the shovel (removes a withered or unwanted crop). */
function clearBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop) return false;
  state.beds[bedIndex] = makeEmptyBed();
  return true;
}

/* One night passes: crops grow on wet soil, pests nibble, ducks eat
   pests, moisture dries by one. Returns a list of overnight events. */
function overnightSoil(state, season) {
  const events = [];
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    if (!bed.crop) { if (bed.moisture > 0) bed.moisture -= 1; continue; }
    const crop = CROPS[bed.crop];
    let rate = bed.moisture > 0 ? 1 : 0.25;
    if (crop.favSeason === season) rate *= 1.5;
    if (bed.pest) rate *= 0.5;
    bed.progress = Math.min(1, bed.progress + rate / crop.days);
    if (bed.moisture > 0) bed.moisture -= 1;
    if (bed.progress >= 1 && !bed.ripeNoted) { bed.ripeNoted = true; events.push(crop.name + ' is ripe in bed ' + (i + 1) + '!'); }
  }
  // Pests arrive on random planted beds; each duck eats one pest.
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    if (bed.crop && !bed.pest && Math.random() < 0.12) { bed.pest = true; events.push('🐛 Pests nibbling the ' + CROPS[bed.crop].name + ' in bed ' + (i + 1) + '!'); }
  }
  let ducksLeft = state.ducks;
  for (let i = 0; i < state.beds.length && ducksLeft > 0; i++) {
    if (state.beds[i].pest) { state.beds[i].pest = false; ducksLeft -= 1; events.push('🦆 A duck gobbled the pests in bed ' + (i + 1) + '.'); }
  }
  return events;
}
