import { useEffect, useState } from "react";
import { sanityClient } from "../sanity/client";
import { SITE_SETTINGS_QUERY } from "../sanity/queries";
import { THEMES, getTheme } from "../config/themes";

const envTheme = process.env.REACT_APP_ACTIVE_THEME?.trim() || null;

export const resolveThemeId = (cmsValue) => {
  if (cmsValue && THEMES[cmsValue]) return cmsValue;
  if (envTheme && THEMES[envTheme]) return envTheme;
  return "none";
};

// Reads the active seasonal theme from Sanity (siteSettings.activeTheme),
// falling back to REACT_APP_ACTIVE_THEME so decorations show immediately.
export const useSiteTheme = () => {
  const [themeId, setThemeId] = useState(() => resolveThemeId(null));

  useEffect(() => {
    let active = true;
    sanityClient
      .withConfig({ useCdn: false })
      .fetch(SITE_SETTINGS_QUERY)
      .then((settings) => {
        if (!active) return;
        setThemeId(resolveThemeId(settings?.activeTheme));
      })
      .catch(() => {
        if (!active) return;
        setThemeId(resolveThemeId(null));
      });
    return () => {
      active = false;
    };
  }, []);

  return getTheme(themeId);
};
