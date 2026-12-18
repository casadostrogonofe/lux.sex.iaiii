import { useMemo, useState } from "react";
import { Mail, Search } from "lucide-react";
import { toast } from "sonner";
import { errorMessage, resendTicket } from "../../api/parties";

const KIND = { free: "Gratuito", cortesia: "Cortesia", vip: "VIP" };

const StatusPill = ({ status }) =>
  status === "checked_in" ? (
    <span className="text-[10px] tracking-[0.2em] uppercase text-[#4ade80]">Entrou</span>
  ) : (
    <span className="text-[10px] tracking-[0.2em] uppercase text-[#7c7893]">Aguardando</span>
  );

export const GuestList = ({ guests, onChange }) => {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? guests.filter((g) => `${g.name} ${g.email} ${g.phone}`.toLowerCase().includes(s)) : guests;
  }, [guests, q]);

  const resend = async (code) => {
    try {
      const r = await resendTicket(code);
      toast[r.email_status === "sent" ? "success" : "error"](
        r.email_status === "sent" ? "E-mail reenviado" : "Não foi possível enviar o e-mail",
      );
      onChange();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div data-testid="guest-list">
      <label className="flex items-center gap-2 bg-[#050208] border border-[#2a1f3d] rounded-xl px-3 mb-4">
        <Search className="w-4 h-4 text-[#5a5470]" />
        <input
          data-testid="guest-list-search"
          placeholder="Buscar nome, e-mail ou telefone"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="flex-1 bg-transparent py-2.5 text-sm text-[#f5f0ff] placeholder-[#5a5470] focus:outline-none"
        />
      </label>
      <ul className="divide-y divide-[#1a1526] max-h-[420px] overflow-y-auto">
        {list.map((g) => (
          <li key={g.code} data-testid={`guest-row-${g.code}`} className="py-3 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-sm text-[#f5f0ff] truncate">{g.name}</p>
              <p className="text-xs text-[#5a5470] truncate">
                {KIND[g.kind]} · {g.email}
              </p>
            </div>
            <StatusPill status={g.status} />
            <button
              type="button"
              title="Reenviar e-mail"
              data-testid={`guest-resend-${g.code}`}
              onClick={() => resend(g.code)}
              className="p-2 rounded-full text-[#7c7893] hover:text-[#b48cff] hover:bg-[#9b30ff]/10 transition-colors duration-200"
            >
              <Mail className="w-4 h-4" />
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="py-6 text-center text-sm text-[#5a5470]">Nenhum convidado.</li>}
      </ul>
    </div>
  );
};
