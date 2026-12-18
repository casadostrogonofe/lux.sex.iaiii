import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CalendarDays, MapPin, Ticket } from "lucide-react";
import { formatPartyDate } from "../../api/parties";

const FALLBACK_BG =
  "radial-gradient(ellipse at 30% 30%, rgba(155,48,255,0.45), transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(212,175,55,0.25), transparent 60%), #0d0816";

export const PartyCard = ({ party, index = 0 }) => {
  const { t, i18n } = useTranslation();
  return (
  <Link
    to={`/vida-noturna/festas/${party.slug}`}
    data-testid={`party-card-${party.slug}`}
    className="group block rounded-2xl overflow-hidden border border-[#1a1526] bg-[#0b0712] hover:border-[#9b30ff]/60 transition-colors duration-300 animate-in fade-in slide-in-from-bottom-4"
    style={{ animationDelay: `${index * 80}ms`, animationFillMode: "both" }}
  >
    <div className="relative aspect-[4/3] overflow-hidden">
      {party.image ? (
        <img
          src={party.image}
          alt={party.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      ) : (
        <div className="w-full h-full" style={{ background: FALLBACK_BG }} />
      )}
      <span className="absolute top-4 left-4 text-[10px] tracking-[0.3em] uppercase px-3 py-1.5 rounded-full bg-[#050208]/80 backdrop-blur text-[#d4af37] border border-[#d4af37]/30 flex items-center gap-1.5">
        <Ticket className="w-3 h-3" /> {t("parties.free_badge")}
      </span>
    </div>
    <div className="p-6">
      <h3 className="font-serif text-2xl text-[#f5f0ff] mb-3 group-hover:text-[#b48cff] transition-colors duration-300">
        {party.title}
      </h3>
      <p className="text-sm text-[#a89fc4] flex items-center gap-2 mb-1.5 first-letter:uppercase">
        <CalendarDays className="w-4 h-4 text-[#9b30ff]" /> {formatPartyDate(party.date, i18n.resolvedLanguage)}
      </p>
      {party.venue && (
        <p className="text-sm text-[#7c7893] flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#9b30ff]" />
          {[party.venue, party.city].filter(Boolean).join(" · ")}
        </p>
      )}
    </div>
  </Link>
  );
};
