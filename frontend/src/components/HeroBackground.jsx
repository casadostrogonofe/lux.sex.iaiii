import { useEffect, useState } from "react";

const DEFAULT_BG =
  "radial-gradient(ellipse 60% 50% at 20% 30%, rgba(75, 22, 130, 0.35), transparent 60%), radial-gradient(ellipse 40% 30% at 80% 70%, rgba(155, 48, 255, 0.15), transparent 70%)";
const MOBILE_QUERY = "(max-width: 767px)";

const useIsMobile = () => {
  const [mobile, setMobile] = useState(
    () => typeof window !== "undefined" && !!window.matchMedia?.(MOBILE_QUERY).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia?.(MOBILE_QUERY);
    if (!mq) return;
    const onChange = (e) => setMobile(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return mobile;
};

const MEDIA_CLASS = "absolute inset-0 w-full h-full object-cover";

export const HeroBackground = ({ media, mobileMedia, overlay }) => {
  const isMobile = useIsMobile();
  const current = isMobile && mobileMedia ? mobileMedia : media;
  return (
    <div
      data-testid={`hero-bg-${current.type}`}
      className="pointer-events-none absolute inset-0"
      style={current.type === "default" ? { background: DEFAULT_BG } : undefined}
    >
      {current.type === "image" && (
        <img data-testid="hero-background-img" src={current.url} alt="" className={MEDIA_CLASS} />
      )}
      {current.type === "video" && (
        <video
          key={current.url}
          data-testid="hero-background-video"
          src={current.url}
          autoPlay
          muted
          loop
          playsInline
          className={MEDIA_CLASS}
        />
      )}
      {overlay && (
        <div
          data-testid="hero-background-overlay"
          className="absolute inset-0"
          style={{ background: overlay }}
        />
      )}
    </div>
  );
};
