// Seasonal/holiday themes for the site. The active theme is controlled from
// Sanity (siteSettings.activeTheme) with an env fallback. Each theme describes
// its decorative particles and optional garland of lights.

export const THEMES = {
  none: { id: "none", label: "Nenhum (padrão)" },
  natal: {
    id: "natal",
    label: "Natal",
    lights: { colors: ["#e53935", "#43a047", "#fbc02d", "#ffffff"] },
    particles: {
      motion: "fall",
      icons: ["Snowflake"],
      colors: ["#ffffff", "#cfe8ff", "#e8f4ff"],
      count: 30,
      sizeRange: [10, 22],
    },
    glow: "#e53935",
  },
  anoNovo: {
    id: "anoNovo",
    label: "Ano Novo",
    lights: { colors: ["#ffd700", "#fff6c2", "#f5c542"] },
    particles: {
      motion: "float",
      icons: ["Sparkles", "Star"],
      colors: ["#ffd700", "#fff2b0", "#ffe169"],
      count: 28,
      sizeRange: [10, 22],
    },
    glow: "#ffd700",
  },
  carnaval: {
    id: "carnaval",
    label: "Carnaval",
    confetti: true,
    particles: {
      motion: "fall",
      icons: ["Star", "Sparkles"],
      colors: ["#ff2d95", "#ffd400", "#00e0ff", "#8a2be2", "#00e676"],
      count: 34,
      sizeRange: [8, 16],
    },
    glow: "#ff2d95",
  },
  independencia: {
    id: "independencia",
    label: "Independência",
    particles: {
      motion: "fall",
      icons: ["Star"],
      colors: ["#009c3b", "#ffdf00", "#002776"],
      count: 26,
      sizeRange: [10, 20],
    },
    glow: "#009c3b",
  },
  diaDasCriancas: {
    id: "diaDasCriancas",
    label: "Dia das Crianças",
    particles: {
      motion: "float",
      icons: ["Star", "Heart", "Sparkles"],
      colors: ["#ff6b6b", "#4dabf7", "#ffd43b", "#69db7c", "#da77f2"],
      count: 24,
      sizeRange: [12, 24],
    },
    glow: "#4dabf7",
  },
  diaDasMaes: {
    id: "diaDasMaes",
    label: "Dia das Mães",
    particles: {
      motion: "float",
      icons: ["Heart", "Flower2"],
      colors: ["#ff6fae", "#ffa6c9", "#ffd1e3", "#ff87ab"],
      count: 24,
      sizeRange: [12, 24],
    },
    glow: "#ff6fae",
  },
  diaDosPais: {
    id: "diaDosPais",
    label: "Dia dos Pais",
    particles: {
      motion: "float",
      icons: ["Star", "Sparkles"],
      colors: ["#4d7cff", "#8fb3ff", "#c7d8ff", "#5b8def"],
      count: 22,
      sizeRange: [12, 22],
    },
    glow: "#4d7cff",
  },
  pascoa: {
    id: "pascoa",
    label: "Páscoa",
    lights: { colors: ["#ffd1dc", "#fff3b0", "#b5ead7", "#c7ceea"] },
    particles: {
      motion: "float",
      icons: ["Egg", "Flower2", "Heart"],
      colors: ["#ff9ec4", "#ffd56b", "#9be3c0", "#b3a0ff", "#ffc1a6"],
      count: 26,
      sizeRange: [12, 26],
    },
    glow: "#ff9ec4",
  },
  orgulhoLGBT: {
    id: "orgulhoLGBT",
    label: "Orgulho LGBTQIAPN+",
    lights: {
      colors: ["#e40303", "#ff8c00", "#ffed00", "#008026", "#004dff", "#750787"],
    },
    particles: {
      motion: "float",
      icons: ["Heart", "Star", "Sparkles"],
      colors: ["#e40303", "#ff8c00", "#ffed00", "#008026", "#004dff", "#750787"],
      count: 32,
      sizeRange: [10, 22],
    },
    glow: "#750787",
  },
};

export const THEME_IDS = Object.keys(THEMES);

export const getTheme = (id) => THEMES[id] || THEMES.none;
