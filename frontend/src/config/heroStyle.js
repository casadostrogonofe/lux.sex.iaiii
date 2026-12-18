const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const TONES = {
  light: {
    tagline: "#d4af37",
    title: "#f5f0ff",
    subtitle: "#a89fc4",
    accent: "linear-gradient(to right, #9b30ff, #b48cff, #e6d5ff)",
  },
  dark: {
    tagline: "#7a5c0f",
    title: "#120a1f",
    subtitle: "#2e2640",
    accent: "linear-gradient(to right, #4b1682, #7a1fd1, #9b30ff)",
  },
};

const DEFAULT_MEDIA = { type: "default" };

const desktopMedia = (c) => {
  if (c.type === "image" && c.image) return { type: "image", url: c.image };
  if (c.type === "video" && c.video) return { type: "video", url: c.video };
  return DEFAULT_MEDIA;
};

// Mobile prefers a file of the same kind as desktop, then any mobile file, then desktop.
const mobileMedia = (c, desktop) => {
  const video = c.mobileVideo && { type: "video", url: c.mobileVideo };
  const image = c.mobileImage && { type: "image", url: c.mobileImage };
  if (desktop.type === "default") return desktop;
  return (desktop.type === "video" ? video || image : image || video) || desktop;
};

// A seasonal theme entry with its own file wins over the general hero settings.
export const pickHeroConfig = (settings, themeId) => {
  const entry = settings?.themes?.find((t) => t?.theme === themeId);
  if (entry && desktopMedia(entry).type !== "default") return entry;
  return settings?.general || {};
};

export const resolveHeroStyle = (config) => {
  const c = config || {};
  const desktop = desktopMedia(c);
  const mobile = mobileMedia(c, desktop);
  const intensity = Math.min(80, Math.max(0, Number(c.overlayIntensity) || 0));
  const overlay =
    desktop.type !== "default" && intensity > 0
      ? `rgba(${c.overlayMode === "lighten" ? "255,255,255" : "0,0,0"}, ${intensity / 100})`
      : null;
  const colors = { ...TONES[c.textTone === "dark" ? "dark" : "light"] };
  const custom = c.textColor?.trim();
  if (custom && HEX.test(custom)) {
    colors.title = custom;
    colors.subtitle = custom;
    colors.accent = `linear-gradient(to right, ${custom}, ${custom})`;
  }
  return { media: desktop, mobileMedia: mobile, overlay, colors };
};
