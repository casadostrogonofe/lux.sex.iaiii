import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, MapPin, Shirt } from "lucide-react";
import { fetchAvailability, fetchParty, formatPartyDate } from "../api/parties";
import { TicketForm } from "../components/parties/TicketForm";

const Info = ({ Icon, children }) => (
  <p className="flex items-center gap-3 text-[#a89fc4]">
    <Icon className="w-4 h-4 text-[#9b30ff] shrink-0" /> {children}
  </p>
);

const statusLabel = (a) => {
  if (!a) return "";
  if (!a.open) return "Ingressos indisponíveis";
  if (a.remaining === 0) return "Esgotado";
  return `${a.remaining} ingressos restantes`;
};

export default function PartyPage() {
  const { slug } = useParams();
  const [party, setParty] = useState(null);
  const [avail, setAvail] = useState(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    fetchParty(slug).then(setParty).catch(() => setMissing(true));
    fetchAvailability(slug).then(setAvail).catch(() => {});
  }, [slug]);

  if (missing)
    return (
      <p data-testid="party-not-found" className="pt-40 pb-24 text-center font-serif text-3xl text-[#7c7893]">
        Festa não encontrada.
      </p>
    );
  if (!party) return <div className="min-h-screen" />;

  const soldOut = !avail?.open || avail?.remaining === 0;
  return (
    <section className="pt-28 md:pt-36 pb-24" data-testid="party-page">
      <div className="max-w-[1200px] mx-auto px-6 md:px-10">
        <Link to="/vida-noturna/festas" data-testid="party-back-link" className="inline-flex items-center gap-2 text-[11px] tracking-[0.3em] uppercase text-[#7c7893] hover:text-[#b48cff] mb-10 transition-colors duration-200">
          <ArrowLeft className="w-3.5 h-3.5" /> Todas as festas
        </Link>
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-12">
          <div>
            {party.image && (
              <img src={party.image} alt={party.title} className="w-full rounded-2xl mb-10 border border-[#1a1526]" />
            )}
            <h1 data-testid="party-title" className="font-serif text-[#f5f0ff] text-4xl sm:text-5xl lg:text-6xl leading-[1.05] mb-8">
              {party.title}
            </h1>
            <div className="space-y-3 mb-8">
              <Info Icon={CalendarDays}>{formatPartyDate(party.date)}</Info>
              {party.venue && <Info Icon={MapPin}>{[party.venue, party.address, party.city].filter(Boolean).join(" · ")}</Info>}
              {party.dressCode && <Info Icon={Shirt}>Dress code: {party.dressCode}</Info>}
            </div>
            {party.description && (
              <p className="text-[#a89fc4] leading-[1.8] whitespace-pre-line font-light">{party.description}</p>
            )}
          </div>
          <aside className="lg:sticky lg:top-28 self-start bg-[#0b0712] border border-[#1a1526] rounded-2xl p-8">
            <span className="text-[10px] tracking-[0.4em] uppercase text-[#d4af37]">Ingresso gratuito</span>
            <p data-testid="party-availability" className="font-serif text-2xl text-[#f5f0ff] mt-2 mb-6">
              {statusLabel(avail)}
            </p>
            <TicketForm slug={slug} disabled={soldOut} />
          </aside>
        </div>
      </div>
    </section>
  );
}
