import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { checkinTicket, errorMessage } from "../../api/parties";
import { QrScanner } from "./QrScanner";

const KIND = { free: "Ingresso gratuito", cortesia: "Cortesia", vip: "VIP" };

const Result = ({ result }) =>
  result.ok ? (
    <div data-testid="checkin-result-ok" className="rounded-2xl border border-[#4ade80]/40 bg-[#4ade80]/10 p-5 flex gap-3 animate-in zoom-in-95">
      <CheckCircle2 className="w-8 h-8 text-[#4ade80] shrink-0" />
      <div>
        <p className="font-serif text-2xl text-[#f5f0ff]">{result.ticket.name}</p>
        <p className="text-xs tracking-[0.25em] uppercase text-[#4ade80]">Entrada liberada · {KIND[result.ticket.kind]}</p>
      </div>
    </div>
  ) : (
    <div data-testid="checkin-result-error" className="rounded-2xl border border-[#ff6b8a]/40 bg-[#ff6b8a]/10 p-5 flex gap-3 animate-in zoom-in-95">
      <XCircle className="w-8 h-8 text-[#ff6b8a] shrink-0" />
      <p className="text-sm text-[#f5f0ff] self-center">{result.message}</p>
    </div>
  );

export const CheckinPanel = ({ slug, onCheckedIn }) => {
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);

  const check = async (value) => {
    if (!value) return;
    try {
      const ticket = await checkinTicket(value, slug);
      setResult({ ok: true, ticket });
      onCheckedIn();
    } catch (err) {
      setResult({ ok: false, message: errorMessage(err, "Ingresso inválido") });
    }
  };

  return (
    <div className="space-y-4" data-testid="checkin-panel">
      <QrScanner onScan={check} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          check(code.trim());
          setCode("");
        }}
        className="grid gap-2"
      >
        <input
          data-testid="checkin-code-input"
          placeholder="Ou digite o código"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full bg-[#050208] border border-[#2a1f3d] rounded-full px-4 py-2.5 text-sm font-mono text-[#f5f0ff] placeholder-[#5a5470] focus:border-[#9b30ff] focus:outline-none"
        />
        <button
          type="submit"
          data-testid="checkin-code-submit"
          className="py-2.5 rounded-full bg-[#9b30ff] hover:bg-[#b048ff] text-white text-[11px] tracking-[0.25em] uppercase transition-colors duration-300"
        >
          Validar
        </button>
      </form>
      {result && <Result result={result} />}
    </div>
  );
};
