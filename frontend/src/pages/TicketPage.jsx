import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { CalendarDays, CheckCircle2, MapPin } from "lucide-react";
import { fetchTicket, formatPartyDate, qrUrl } from "../api/parties";

export default function TicketPage() {
  const { code } = useParams();
  const { t, i18n } = useTranslation();
  const [ticket, setTicket] = useState(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    fetchTicket(code).then(setTicket).catch(() => setMissing(true));
  }, [code]);

  if (missing)
    return (
      <p data-testid="ticket-not-found" className="pt-40 pb-24 text-center font-serif text-3xl text-[#7c7893]">
        {t("parties.ticket_not_found")}
      </p>
    );
  if (!ticket) return <div className="min-h-screen" />;

  const used = ticket.status === "checked_in";
  return (
    <section className="pt-28 md:pt-36 pb-24 px-6" data-testid="ticket-page">
      <div className="max-w-md mx-auto rounded-3xl border border-[#2a1f3d] bg-[#0b0712] overflow-hidden animate-in fade-in zoom-in-95 duration-500">
        <div className="p-8 border-b border-dashed border-[#2a1f3d]">
          <span data-testid="ticket-kind" className="text-[10px] tracking-[0.4em] uppercase text-[#d4af37]">
            {t(`parties.kind_${ticket.kind}`)}
          </span>
          <h1 data-testid="ticket-party-title" className="font-serif text-3xl text-[#f5f0ff] mt-2 mb-5">
            {ticket.party_title}
          </h1>
          <p className="text-sm text-[#a89fc4] flex items-center gap-2 mb-1.5 first-letter:uppercase">
            <CalendarDays className="w-4 h-4 text-[#9b30ff]" /> {formatPartyDate(ticket.party_date, i18n.resolvedLanguage)}
          </p>
          {ticket.venue && (
            <p className="text-sm text-[#a89fc4] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#9b30ff]" /> {[ticket.venue, ticket.address].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
        <div className="p-8 text-center">
          <p data-testid="ticket-holder" className="text-[#f5f0ff] mb-5">{ticket.name}</p>
          <div className={`inline-block bg-white p-4 rounded-2xl ${used ? "opacity-30" : ""}`}>
            <img data-testid="ticket-qr" src={qrUrl(ticket.code)} alt={t("parties.ticket_qr_alt")} className="w-56 h-56" />
          </div>
          <p data-testid="ticket-code" className="mt-4 font-mono tracking-[0.2em] text-[#b48cff]">{ticket.code}</p>
          {used ? (
            <p data-testid="ticket-status-used" className="mt-5 inline-flex items-center gap-2 text-sm text-[#4ade80]">
              <CheckCircle2 className="w-4 h-4" /> {t("parties.ticket_used")}
            </p>
          ) : (
            <p data-testid="ticket-status-valid" className="mt-5 text-xs text-[#7c7893]">
              {t("parties.ticket_hint")}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
