import React, { useEffect, useMemo, useState } from "react";
import { Snowflake, Sparkles, Star, Heart, Flower2, Egg, Rabbit } from "lucide-react";
import { useSiteTheme } from "../hooks/useSiteTheme";

const ICON_MAP = { Snowflake, Sparkles, Star, Heart, Flower2, Egg, Rabbit };

const makeParticles = (theme) => {
  const p = theme.particles;
  if (!p) return [];
  const items = [];
  for (let i = 0; i < p.count; i++) {
    items.push({
      id: i,
      left: Math.random() * 100,
      size: p.sizeRange[0] + Math.random() * (p.sizeRange[1] - p.sizeRange[0]),
      color: p.colors[i % p.colors.length],
      iconName: p.icons ? p.icons[i % p.icons.length] : "Star",
      delay: Math.random() * 12,
      duration: 9 + Math.random() * 11,
      drift: Math.random() * 70 - 35,
      opacity: 0.5 + Math.random() * 0.5,
    });
  }
  return items;
};

// Fixed, non-interactive overlay that renders the active seasonal theme's
// decorations (falling/floating particles + optional garland of lights).
const SeasonalDecorations = () => {
  const theme = useSiteTheme();
  const particles = useMemo(() => makeParticles(theme), [theme]);
  // Confine particles to the area above the page's filter bar (if present),
  // tracking it as the user scrolls. Falls back to full viewport height.
  const [boundary, setBoundary] = useState(null);

  useEffect(() => {
    if (!theme || theme.id === "none") return undefined;
    const measure = () => {
      const el = document.querySelector("[data-snow-boundary]");
      if (!el) {
        setBoundary(null);
        return;
      }
      const top = el.getBoundingClientRect().top;
      setBoundary(Math.max(0, Math.min(top, window.innerHeight)));
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    const interval = setInterval(measure, 600);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      clearInterval(interval);
    };
  }, [theme]);

  if (!theme || theme.id === "none") return null;

  const motionName = theme.particles?.motion === "float" ? "lux-rise" : "lux-fall";
  const isConfetti = Boolean(theme.confetti);

  return (
    <div data-testid={`seasonal-theme-${theme.id}`} aria-hidden="true">
      {theme.lights && (
        <div
          className="fixed top-0 left-0 right-0 z-[55] pointer-events-none flex justify-between px-3 sm:px-8"
          data-testid="theme-garland"
        >
          {Array.from({ length: 28 }).map((_, i) => {
            const c = theme.lights.colors[i % theme.lights.colors.length];
            return (
              <span
                key={i}
                className="block rounded-full"
                style={{
                  width: 9,
                  height: 9,
                  backgroundColor: c,
                  boxShadow: `0 0 9px 2px ${c}`,
                  marginTop: i % 2 === 0 ? 5 : 15,
                  animation: `lux-twinkle ${1.4 + (i % 5) * 0.3}s ease-in-out ${i * 0.12}s infinite`,
                }}
              />
            );
          })}
        </div>
      )}

      <div
        className="fixed top-0 left-0 right-0 z-[41] pointer-events-none overflow-hidden"
        style={{ height: boundary != null ? `${boundary}px` : "100vh" }}
      >
        {particles.map((pt) => {
          const style = {
            position: "absolute",
            top: 0,
            left: `${pt.left}%`,
            color: pt.color,
            "--lux-drift": `${pt.drift}px`,
            "--lux-op": pt.opacity,
            animation: `${motionName} ${pt.duration}s linear ${pt.delay}s infinite`,
          };

          if (isConfetti) {
            return (
              <span
                key={pt.id}
                style={{
                  ...style,
                  width: pt.size,
                  height: pt.size * 0.55,
                  backgroundColor: pt.color,
                  borderRadius: 2,
                }}
              />
            );
          }

          const Icon = ICON_MAP[pt.iconName] || Star;
          return (
            <span
              key={pt.id}
              style={{ ...style, filter: `drop-shadow(0 0 6px ${pt.color})` }}
            >
              <Icon size={pt.size} strokeWidth={1.6} />
            </span>
          );
        })}
      </div>
    </div>
  );
};

export default SeasonalDecorations;
