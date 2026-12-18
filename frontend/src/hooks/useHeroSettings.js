import { useEffect, useState } from "react";
import { sanityClient } from "../sanity/client";
import { HERO_SETTINGS_QUERY } from "../sanity/queries";
import { pickHeroConfig, resolveHeroStyle } from "../config/heroStyle";
import { resolveThemeId } from "./useSiteTheme";

// Hero background (general or per seasonal theme), overlay and text colors from Sanity.
export const useHeroSettings = () => {
  const [style, setStyle] = useState(() => resolveHeroStyle(null));

  useEffect(() => {
    let active = true;
    sanityClient
      .withConfig({ useCdn: false })
      .fetch(HERO_SETTINGS_QUERY)
      .then((settings) => {
        if (!active) return;
        const themeId = resolveThemeId(settings?.activeTheme);
        setStyle(resolveHeroStyle(pickHeroConfig(settings, themeId)));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return style;
};
