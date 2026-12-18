const DEFAULT_BG =
  "radial-gradient(ellipse 60% 50% at 20% 30%, rgba(75, 22, 130, 0.35), transparent 60%), radial-gradient(ellipse 40% 30% at 80% 70%, rgba(155, 48, 255, 0.15), transparent 70%)";

export const HeroBackground = ({ media, overlay }) => (
  <div
    data-testid={`hero-bg-${media.type}`}
    className="pointer-events-none absolute inset-0"
    style={media.type === "default" ? { background: DEFAULT_BG } : undefined}
  >
    {media.type === "image" && (
      <img
        data-testid="hero-background-img"
        src={media.url}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
      />
    )}
    {media.type === "video" && (
      <video
        data-testid="hero-background-video"
        src={media.url}
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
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
