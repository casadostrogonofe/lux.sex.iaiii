import { useEffect, useState } from "react";
import { sanityClient } from "../sanity/client";
import { HERO_SETTINGS_QUERY } from "../sanity/queries";
import { resolveHeroStyle } from "../config/heroStyle";

// Hero background (image/video), overlay and text colors from Sanity siteSettings.
export const useHeroSettings = () => {
  const [style, setStyle] = useState(() => resolveHeroStyle(null));

  useEffect(() => {
    let active = true;
    sanityClient
      .withConfig({ useCdn: false })
      .fetch(HERO_SETTINGS_QUERY)
      .then((settings) => active && setStyle(resolveHeroStyle(settings)))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return style;
};
