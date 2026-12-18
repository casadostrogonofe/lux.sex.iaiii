import { useCallback, useEffect, useState } from "react";
import { sanityClient } from "../sanity/client";
import { SITE_SETTINGS_QUERY } from "../sanity/queries";

const envFallback = process.env.REACT_APP_SOUNDCLOUD_URL?.trim() || null;

export const isAllowedSoundCloudUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    const parsed = new URL(value);
    const host = parsed.hostname.toLowerCase();
    return (
      parsed.protocol === "https:" &&
      (host === "soundcloud.com" ||
        host.endsWith(".soundcloud.com") ||
        host === "on.soundcloud.com")
    );
  } catch {
    return false;
  }
};

// Converts a SoundCloud share link into the widget-friendly form. New share
// links embed the secret token as a trailing path segment (/s-XXXX) plus
// tracking params (si, utm_*); the widget API can only enumerate tracks when
// the token is passed as ?secret_token=XXXX, so we rewrite it here.
export const normalizeSoundCloudUrl = (value) => {
  try {
    const parsed = new URL(value);
    const segments = parsed.pathname.split("/").filter(Boolean);
    let secret = parsed.searchParams.get("secret_token");
    const last = segments[segments.length - 1];
    if (!secret && last && /^s-[A-Za-z0-9]+$/.test(last)) {
      secret = last;
      segments.pop();
    }
    const cleaned = new URL(`${parsed.origin}/${segments.join("/")}`);
    if (secret) cleaned.searchParams.set("secret_token", secret);
    return cleaned.toString();
  } catch {
    return value;
  }
};

export const useSoundCloudUrl = () => {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({ url: null, loading: true, error: false });
  const retry = useCallback(() => setReloadKey((value) => value + 1), []);

  useEffect(() => {
    let active = true;
    setState((current) => ({ ...current, loading: true, error: false }));

    sanityClient
      .withConfig({ useCdn: false })
      .fetch(SITE_SETTINGS_QUERY)
      .then((settings) => {
        if (!active) return;
        const cmsUrl = settings?.soundcloudUrl;
        const raw = isAllowedSoundCloudUrl(cmsUrl)
          ? cmsUrl.trim()
          : isAllowedSoundCloudUrl(envFallback)
            ? envFallback
            : null;
        const url = raw ? normalizeSoundCloudUrl(raw) : null;
        setState({ url, loading: false, error: false });
      })
      .catch(() => {
        if (!active) return;
        setState({
          url: isAllowedSoundCloudUrl(envFallback)
            ? normalizeSoundCloudUrl(envFallback)
            : null,
          loading: false,
          error: true,
        });
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  return { ...state, retry };
};