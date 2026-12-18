import { useEffect, useState } from "react";
import { PartyPopper } from "lucide-react";
import { useTranslation } from "react-i18next";
import { menuLabel } from "../i18n/menuMap";
import { fetchParties } from "../api/parties";
import { PartyCard } from "../components/parties/PartyCard";

export default function PartiesPage() {
  const { t } = useTranslation();
  const [parties, setParties] = useState(null);

  useEffect(() => {
    fetchParties()
      .then(setParties)
      .catch(() => setParties([]));
  }, []);

  return (
    <section className="pt-32 md:pt-40 pb-24 min-h-screen" data-testid="parties-page">
      <div className="max-w-[1280px] mx-auto px-6 md:px-10">
        <span className="text-[10px] md:text-xs tracking-[0.5em] text-[#d4af37] uppercase flex items-center gap-2 mb-6">
          <PartyPopper className="w-3.5 h-3.5" /> {menuLabel(t, "/vida-noturna", "Vida Noturna")}
        </span>
        <h1 className="font-serif text-[#f5f0ff] text-4xl sm:text-5xl lg:text-6xl mb-4">
          {menuLabel(t, "/vida-noturna/festas", "Festas")}
        </h1>
        <p className="text-[#a89fc4] text-base md:text-lg max-w-xl mb-14 font-light">
          {t("parties.subtitle")}
        </p>
        {parties === null ? (
          <p className="text-[#5a5470]">{t("parties.loading")}</p>
        ) : parties.length === 0 ? (
          <p data-testid="parties-empty" className="font-serif text-2xl text-[#7c7893] py-16">
            {t("parties.empty")}
          </p>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {parties.map((p, i) => (
              <PartyCard key={p.slug} party={p} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
