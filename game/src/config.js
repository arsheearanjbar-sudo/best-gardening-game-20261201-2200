// Sunpetal Acres — crop, season and tuning constants.
// Every number the rules use lives here so balancing never touches the logic.
export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// The season is 28 days: four weeks of seven days. Each week favours one
// crop; planting that crop in its week doubles its harvest.
export const SEASON_DAYS = 28;
export const SEASON_NAME = 'Sunpetal Season';
export const WEEK_FAVOURITE = ['amberoot', 'dewberry', 'emberberry', 'goldgourd'];

// A crop: days to grow, what a harvest sells for, what a seed costs,
// and how many seeds a fresh gardener starts with.
export const CROPS = {
  amberoot: {
    id: 'amberoot', name: 'Amberoot', key: '1',
    days: 2, seedCost: 3, sellPrice: 9, startSeeds: 6,
    sprout: '#7ec850', leaf: '#3f9e3a', fruit: '#e8912d',
    blurb: 'Quick and steady. Ready in two days.',
  },
  dewberry: {
    id: 'dewberry', name: 'Dewberry', key: '2',
    days: 3, seedCost: 5, sellPrice: 16, startSeeds: 4,
    sprout: '#8fd0a0', leaf: '#2f8f5b', fruit: '#7a4fd0',
    blurb: 'Sweet violet berries on a low bush.',
  },
  emberberry: {
    id: 'emberberry', name: 'Emberberry', key: '3',
    days: 4, seedCost: 8, sellPrice: 26, startSeeds: 3,
    sprout: '#a5d86e', leaf: '#4a7d2c', fruit: '#d93a2b',
    blurb: 'Slow, warm and worth the wait.',
  },
  moonmelon: {
    id: 'moonmelon', name: 'Moonmelon', key: '4',
    days: 5, seedCost: 12, sellPrice: 40, startSeeds: 2,
    sprout: '#9ed48a', leaf: '#2e7d4f', fruit: '#cfe86a',
    blurb: 'A pale giant. Five days, big pay-off.',
  },
  goldgourd: {
    id: 'goldgourd', name: 'Goldgourd', key: '5',
    days: 6, seedCost: 18, sellPrice: 65, startSeeds: 1,
    sprout: '#b5dd7a', leaf: '#3a6e2e', fruit: '#f2b705',
    blurb: 'The season prize. Six days, golden.',
  },
};
export const CROP_ORDER = ['amberoot', 'dewberry', 'emberberry', 'moonmelon', 'goldgourd'];

// Soil: a watered bed holds moisture for MOISTURE_DAYS days; a dry bed
// stalls growth. Rain waters every bed for free.
export const MOISTURE_DAYS = 2;
export const WATER_CAN_CAPACITY = 6; // waterings before the can runs dry
export const WEATHERS = ['sunny', 'cloudy', 'rainy'];
export const WEATHER_CHANCE = { sunny: 0.55, cloudy: 0.3, rainy: 0.15 };

// The garden: 4 beds across, 3 down.
export const BEDS_COLS = 4;
export const BEDS_ROWS = 3;
export const BED_COUNT = BEDS_COLS * BEDS_ROWS;

// Starting purse and the shop: seeds are bought one at a time.
export const START_COINS = 40;
export const START_DAY = 1;
