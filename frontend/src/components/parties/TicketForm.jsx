import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Loader2, Ticket } from "lucide-react";
import { toast } from "sonner";
import { claimTicket, errorMessage } from "../../api/parties";

const FIELDS = [
  { name: "name", type: "text", autoComplete: "name" },
  { name: "email", type: "email", autoComplete: "email" },
  { name: "phone", type: "tel", autoComplete: "tel" },
];

export const TicketForm = ({ slug, disabled }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const ticket = await claimTicket(slug, form);
      toast.success(
        t(ticket.email_status === "sent" ? "parties.toast_sent" : "parties.toast_saved"),
      );
      navigate(`/ingresso/${ticket.code}`);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} data-testid="ticket-form" className="space-y-4">
      {FIELDS.map((f) => (
        <label key={f.name} className="block">
          <span className="text-[10px] tracking-[0.3em] uppercase text-[#7c7893]">{t(`parties.form_${f.name}`)}</span>
          <input
            data-testid={`ticket-form-${f.name}`}
            required
            type={f.type}
            autoComplete={f.autoComplete}
            value={form[f.name]}
            onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
            className="mt-2 w-full bg-[#050208] border border-[#2a1f3d] rounded-xl px-4 py-3 text-[#f5f0ff] placeholder-[#5a5470] focus:border-[#9b30ff] focus:outline-none transition-colors duration-200"
          />
        </label>
      ))}
      <button
        type="submit"
        data-testid="ticket-form-submit"
        disabled={disabled || loading}
        className="w-full flex items-center justify-center gap-2 bg-[#9b30ff] hover:bg-[#b048ff] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs tracking-[0.3em] uppercase py-4 rounded-full transition-colors duration-300"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Ticket className="w-4 h-4" />}
        {t("parties.form_submit")}
      </button>
      <p className="text-[11px] text-[#5a5470] leading-relaxed">
        {t("parties.form_note")}
      </p>
    </form>
  );
};
