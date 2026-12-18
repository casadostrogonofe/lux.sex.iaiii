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

export const resolveHeroStyle = (settings) => {
  const s = settings || {};
  const media =
    s.heroBackgroundType === "image" && s.heroImage
      ? { type: "image", url: s.heroImage }
      : s.heroBackgroundType === "video" && s.heroVideo
        ? { type: "video", url: s.heroVideo }
        : { type: "default" };
  const intensity = Math.min(80, Math.max(0, Number(s.heroOverlayIntensity) || 0));
  const overlay =
    media.type !== "default" && intensity > 0
      ? `rgba(${s.heroOverlayMode === "lighten" ? "255,255,255" : "0,0,0"}, ${intensity / 100})`
      : null;
  const tone = { ...TONES[s.heroTextTone === "dark" ? "dark" : "light"] };
  const custom = s.heroTextColor?.trim();
  if (custom && HEX.test(custom)) {
    tone.title = custom;
    tone.subtitle = custom;
    tone.accent = `linear-gradient(to right, ${custom}, ${custom})`;
  }
  return { media, overlay, colors: tone };
};
