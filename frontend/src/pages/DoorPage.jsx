import { useCallback, useEffect, useState } from "react";
import { Download, LogOut } from "lucide-react";
import { toast } from "sonner";
import {
  downloadGuestsCsv,
  fetchDoorParties,
  fetchGuests,
  formatPartyDate,
  getDoorCode,
  setDoorCode,
} from "../api/parties";
import { DoorLogin } from "../components/parties/DoorLogin";
import { CheckinPanel } from "../components/parties/CheckinPanel";
import { CourtesyForm } from "../components/parties/CourtesyForm";
import { GuestList } from "../components/parties/GuestList";

const Card = ({ title, children, testId }) => (
  <div data-testid={testId} className="bg-[#0b0712] border border-[#1a1526] rounded-2xl p-6">
    <h2 className="text-[10px] tracking-[0.4em] uppercase text-[#d4af37] mb-5">{title}</h2>
    {children}
  </div>
);

const Stats = ({ stats }) => (
  <div className="grid grid-cols-4 gap-3 mb-8" data-testid="door-stats">
    {[["total", "Total"], ["checked_in", "Entraram"], ["cortesia", "Cortesias"], ["vip", "VIP"]].map(([k, l]) => (
      <div key={k} className="bg-[#0b0712] border border-[#1a1526] rounded-xl p-4">
        <p data-testid={`door-stat-${k}`} className="font-serif text-3xl text-[#f5f0ff]">{stats?.[k] ?? 0}</p>
        <p className="text-[10px] tracking-[0.25em] uppercase text-[#7c7893]">{l}</p>
      </div>
    ))}
  </div>
);

export default function DoorPage() {
  const [authed, setAuthed] = useState(!!getDoorCode());
  const [parties, setParties] = useState([]);
  const [slug, setSlug] = useState("");
  const [data, setData] = useState(null);

  const logout = () => {
    setDoorCode("");
    setAuthed(false);
  };

  useEffect(() => {
    if (!authed) return;
    fetchDoorParties()
      .then((list) => {
        setParties(list);
        setSlug((s) => s || list[0]?.slug || "");
      })
      .catch((err) => err?.response?.status === 401 && logout());
  }, [authed]);

  const reload = useCallback(() => {
    if (slug) fetchGuests(slug).then(setData).catch(() => {});
  }, [slug]);
  useEffect(reload, [reload]);

  if (!authed)
    return (
      <section className="pt-36 pb-24 px-6 min-h-screen" data-testid="door-page">
        <DoorLogin onSuccess={() => setAuthed(true)} />
      </section>
    );

  return (
    <section className="pt-28 md:pt-36 pb-24 min-h-screen" data-testid="door-page">
      <div className="max-w-[1200px] mx-auto px-4 md:px-10">
        <div className="flex flex-wrap items-center gap-4 mb-8">
          <h1 className="font-serif text-4xl text-[#f5f0ff] mr-auto">Portaria</h1>
          <select
            data-testid="door-party-select"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="bg-[#0b0712] border border-[#2a1f3d] rounded-full px-4 py-2.5 text-sm text-[#f5f0ff] focus:border-[#9b30ff] focus:outline-none"
          >
            {parties.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.title} — {formatPartyDate(p.date)}
              </option>
            ))}
          </select>
          {slug && (
            <button
              type="button"
              data-testid="door-export-csv"
              onClick={() => downloadGuestsCsv(slug).catch(() => toast.error("Não foi possível baixar a planilha"))}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#d4af37]/50 text-[#d4af37] hover:bg-[#d4af37]/10 text-[11px] tracking-[0.25em] uppercase transition-colors duration-200"
            >
              <Download className="w-4 h-4" /> Baixar planilha
            </button>
          )}
          <button type="button" data-testid="door-logout" onClick={logout} className="p-2.5 rounded-full border border-[#2a1f3d] text-[#7c7893] hover:text-[#f5f0ff] transition-colors duration-200" title="Sair">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
        {!slug ? (
          <p data-testid="door-no-parties" className="text-[#7c7893]">Nenhuma festa cadastrada no Sanity.</p>
        ) : (
          <>
            <Stats stats={data?.stats} />
            <div className="grid lg:grid-cols-3 gap-6">
              <Card title="Validar entrada" testId="door-checkin-card"><CheckinPanel slug={slug} onCheckedIn={reload} /></Card>
              <Card title="Cortesia / VIP" testId="door-courtesy-card"><CourtesyForm slug={slug} onIssued={reload} /></Card>
              <Card title="Lista de convidados" testId="door-guests-card"><GuestList guests={data?.guests || []} onChange={reload} /></Card>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
