import { useState } from "react";
import { Crown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { errorMessage, issueCourtesy } from "../../api/parties";

const EMPTY = { name: "", email: "", phone: "", kind: "cortesia" };
const INPUT =
  "w-full bg-[#050208] border border-[#2a1f3d] rounded-xl px-4 py-2.5 text-sm text-[#f5f0ff] placeholder-[#5a5470] focus:border-[#9b30ff] focus:outline-none";

export const CourtesyForm = ({ slug, onIssued }) => {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const t = await issueCourtesy(slug, form);
      toast.success(
        `${t.kind === "vip" ? "VIP" : "Cortesia"} emitida para ${t.name}${t.email_status === "sent" ? " — e-mail enviado" : " — e-mail não enviado"}`,
      );
      setForm(EMPTY);
      onIssued();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} data-testid="courtesy-form" className="space-y-3">
      <input data-testid="courtesy-name" required placeholder="Nome" value={form.name} onChange={set("name")} className={INPUT} />
      <input data-testid="courtesy-email" required type="email" placeholder="E-mail" value={form.email} onChange={set("email")} className={INPUT} />
      <input data-testid="courtesy-phone" type="tel" placeholder="Telefone (opcional)" value={form.phone} onChange={set("phone")} className={INPUT} />
      <div className="flex gap-2">
        {["cortesia", "vip"].map((k) => (
          <button
            key={k}
            type="button"
            data-testid={`courtesy-kind-${k}`}
            onClick={() => setForm({ ...form, kind: k })}
            className={`flex-1 text-[11px] tracking-[0.25em] uppercase py-2.5 rounded-full border transition-colors duration-200 ${
              form.kind === k
                ? "border-[#d4af37] text-[#d4af37] bg-[#d4af37]/10"
                : "border-[#2a1f3d] text-[#7c7893] hover:text-[#f5f0ff]"
            }`}
          >
            {k === "vip" ? "VIP" : "Cortesia"}
          </button>
        ))}
      </div>
      <button
        type="submit"
        data-testid="courtesy-submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-[#d4af37] hover:bg-[#e2c25a] disabled:opacity-50 text-[#050208] text-xs tracking-[0.3em] uppercase py-3 rounded-full transition-colors duration-300"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Crown className="w-4 h-4" />}
        Emitir e enviar
      </button>
    </form>
  );
};
