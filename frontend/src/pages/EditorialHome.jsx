import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, Filter } from "lucide-react";
import TimelinePostCard, { TimelineAdCard } from "../components/TimelinePostCard";
import PartnersSidebar from "../components/PartnersSidebar";
import Newsletter from "../components/Newsletter";
import HoroscopeFeedCard from "../components/horoscope/HoroscopeFeedCard";
import { menuConfig } from "../mock/mockData";
import { menuLabel } from "../i18n/menuMap";
import { fetchAllArticles } from "../sanity/articles";
import { fetchAdsByPlacement } from "../sanity/ads";
import { HeroBackground } from "../components/HeroBackground";
import { useHeroSettings } from "../hooks/useHeroSettings";

// Editorial sections we want to show as latest
const EDITORIAL_SECTIONS = [
  { id: "turismo", label: "Turismo" },
  { id: "bem-estar", label: "Bem Estar" },
  { id: "vida-noturna", label: "Vida Noturna" },
  { id: "gastronomia", label: "Gastronomia" },
  { id: "bem-estar/politica", label: "Política", href: "/bem-estar/politica" },
];

// Política only appears on its own page and filter, never in the main feed.
const HOME_EXCLUDED = "bem-estar/politica";

const EditorialHome = () => {
  const { t, i18n } = useTranslation();
  const [activeFilter, setActiveFilter] = useState("all");
  const [ads, setAds] = useState([]);
  const [posts, setPosts] = useState(null);
  const hero = useHeroSettings();

  useEffect(() => {
    (async () => {
      const list = await fetchAdsByPlacement("timeline_inline");
      setAds(list || []);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      const lang = (i18n.resolvedLanguage || "pt").split("-")[0];
      const data = await fetchAllArticles(lang);
      setPosts(data || []);
    })();
  }, [i18n.resolvedLanguage]);

  // Chronological feed: newest first (posts arrive date-desc); the most
  // recent article is always highlighted at the top.
  const feed = useMemo(() => {
    if (!posts) return null;
    const list =
      activeFilter === "all"
        ? posts.filter((p) => !p.path?.startsWith(HOME_EXCLUDED))
        : posts.filter(
            (p) =>
              p.path === activeFilter ||
              p.path?.startsWith(activeFilter + "/")
          );
    return list.map((p, idx) => ({ ...p, isNew: idx === 0 }));
  }, [activeFilter, posts]);

  return (
    <>
      {/* Hero */}
      <section className="relative pt-32 md:pt-40 pb-12 border-b border-[#1a1526] overflow-hidden">
        <HeroBackground
          media={hero.media}
          mobileMedia={hero.mobileMedia}
          overlay={hero.overlay}
        />
        <div className="relative max-w-[1280px] mx-auto px-6 md:px-10">
          <div className="flex items-center gap-6 mb-8">
            <div className="h-px w-16 md:w-24 bg-gradient-to-r from-transparent to-[#d4af37]" />
            <span
              data-testid="hero-tagline"
              style={{ color: hero.colors.tagline }}
              className="text-[10px] md:text-xs tracking-[0.5em] uppercase flex items-center gap-2"
            >
              <Sparkles className="w-3 h-3" />
              {t("home_hero.tagline")}
            </span>
          </div>

          <h1
            data-testid="hero-title"
            style={{ color: hero.colors.title }}
            className="font-serif text-5xl md:text-7xl lg:text-[88px] leading-[1.02] mb-6">
            {t("home_hero.title_pre")}{" "}
            <span
              style={{ backgroundImage: hero.colors.accent }}
              className="italic bg-clip-text text-transparent"
            >
              {t("home_hero.title_em")}
            </span>
          </h1>

          <p
            data-testid="hero-subtitle"
            style={{ color: hero.colors.subtitle }}
            className="text-base md:text-lg leading-[1.75] font-light max-w-2xl mb-10">
            {t("home_hero.subtitle")}
          </p>
        </div>
      </section>

      {/* Filter chips */}
      <section
        data-snow-boundary
        className="sticky top-[72px] md:top-[80px] z-30 bg-[#050208]/95 backdrop-blur-lg border-b border-[#1a1526]"
      >
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-3">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-thin">
            <Filter className="w-3.5 h-3.5 text-[#5a5470] flex-shrink-0" />
            <button
              data-testid="home-filter-all"
              onClick={() => setActiveFilter("all")}
              className={`shrink-0 text-[10px] md:text-[11px] tracking-[0.25em] uppercase px-4 py-2 rounded-full border transition-colors duration-300 whitespace-nowrap ${
                activeFilter === "all"
                  ? "border-[#9b30ff] text-[#9b30ff] bg-[#9b30ff]/10"
                  : "border-[#1a1526] text-[#7c7893] hover:border-[#9b30ff]/40 hover:text-[#f5f0ff]"
              }`}
            >
              {t("home.filter_all")}
            </button>
            {EDITORIAL_SECTIONS.map((s) => (
              <button
                key={s.id}
                data-testid={`home-filter-${s.id.replace("/", "-")}`}
                onClick={() => setActiveFilter(s.id)}
                className={`shrink-0 text-[10px] md:text-[11px] tracking-[0.25em] uppercase px-4 py-2 rounded-full border transition-colors duration-300 whitespace-nowrap ${
                  activeFilter === s.id
                    ? "border-[#9b30ff] text-[#9b30ff] bg-[#9b30ff]/10"
                    : "border-[#1a1526] text-[#7c7893] hover:border-[#9b30ff]/40 hover:text-[#f5f0ff]"
                }`}
              >
                {menuLabel(t, s.href || "/" + s.id, s.label)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline feed + partners sidebar */}
      <section className="py-12">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 flex flex-col lg:flex-row gap-10 lg:justify-center">
          <div className="flex-1 lg:max-w-[760px]">
            {feed === null ? (
              <div data-testid="home-feed-loading" className="space-y-6">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-64 rounded-2xl bg-[#0b0712] border border-[#1a1526] animate-pulse" />
                ))}
              </div>
            ) : feed.length === 0 ? (
              <p className="text-center text-[#7c7893] py-24 font-serif text-2xl">
                {t("home.empty")}
              </p>
            ) : (
              <div className="space-y-6">
                <HoroscopeFeedCard />
                {feed.map((post, idx) => (
                  <React.Fragment key={post.id}>
                    <TimelinePostCard post={post} isNew={post.isNew} />
                    {(idx + 1) % 4 === 0 && ads.length > 0 && (
                      <TimelineAdCard
                        banner={ads[Math.floor(idx / 4) % ads.length]}
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}

            {/* Explore more */}
            <div className="mt-16 border-t border-[#1a1526] pt-10 text-center">
              <span className="text-[10px] tracking-[0.5em] text-[#9b30ff] uppercase block mb-5">
                {t("home.explore")}
              </span>
              <div className="flex flex-wrap justify-center gap-3">
                {menuConfig
                  .filter((m) => !m.external && m.children && m.label !== "Shop")
                  .map((m) => (
                    <Link
                      key={m.href}
                      to={m.href}
                      className="text-[11px] tracking-[0.3em] uppercase px-5 py-3 border border-[#1a1526] text-[#7c7893] hover:border-[#9b30ff] hover:text-[#9b30ff] rounded-full transition-colors duration-300 flex items-center gap-2"
                    >
                      {menuLabel(t, m.href, m.label)}
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  ))}
              </div>
            </div>
          </div>

          <PartnersSidebar />
        </div>
      </section>

      <Newsletter />
    </>
  );
};

export default EditorialHome;
