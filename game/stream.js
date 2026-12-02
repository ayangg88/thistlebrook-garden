/* Thistlebrook Farm — the stream and the weather. The water wheel on
   the stream grinds water into the can every day; rain soaks every
   bed for free and refills the can. */
const SEASONS = [
  { name: 'Spring', icon: '🌸', days: 28 },
  { name: 'Summer', icon: '☀️', days: 28 },
  { name: 'Autumn', icon: '🍂', days: 28 },
  { name: 'Winter', icon: '❄️', days: 28 },
];
const TOTAL_DAYS = 112;
const CAN_MAX = 6;
const WHEEL_PER_DAY = 3;

/* Day number (1-based) -> season object and day-of-season. */
function seasonForDay(day) {
  const idx = Math.min(3, Math.floor((day - 1) / 28));
  return { season: SEASONS[idx], index: idx, dayInSeason: ((day - 1) % 28) + 1 };
}

/* Roll the weather for a new day. Rain is likelier in Spring/Autumn. */
function rollWeather(seasonName) {
  const chance = seasonName === 'Spring' || seasonName === 'Autumn' ? 0.35 : 0.2;
  if (Math.random() < chance) return 'rain';
  if (seasonName === 'Winter' && Math.random() < 0.25) return 'snow';
  return 'sun';
}

function weatherText(weather) {
  if (weather === 'rain') return '🌧️ Rainy — every bed soaked for free, can refilled!';
  if (weather === 'snow') return '❄️ Snow — slow growing day, beds stay damp.';
  return '☀️ Sunny · the water wheel turns';
}

/* Morning water: the wheel adds water, rain fills the can and soaks beds. */
function morningWater(state, weather) {
  state.canWater = Math.min(CAN_MAX, state.canWater + WHEEL_PER_DAY);
  state.streamWater = Math.min(12, state.streamWater + WHEEL_PER_DAY);
  if (weather === 'rain') {
    state.canWater = CAN_MAX;
    for (const bed of state.beds) bed.moisture = 3;
  }
  if (weather === 'snow') {
    for (const bed of state.beds) if (bed.moisture < 1) bed.moisture = 1;
  }
}
