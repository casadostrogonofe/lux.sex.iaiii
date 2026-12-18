import { useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { doorLogin, errorMessage, setDoorCode } from "../../api/parties";

export const DoorLogin = ({ onSuccess }) => {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await doorLogin(code.trim());
      setDoorCode(code.trim());
      onSuccess();
    } catch (err) {
      setError(errorMessage(err, "Código inválido."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      data-testid="door-login-form"
      className="max-w-sm mx-auto bg-[#0b0712] border border-[#1a1526] rounded-2xl p-8"
    >
      <KeyRound className="w-6 h-6 text-[#d4af37] mb-4" />
      <h2 className="font-serif text-3xl text-[#f5f0ff] mb-2">Portaria</h2>
      <p className="text-sm text-[#7c7893] mb-6">Digite o código de acesso da equipe.</p>
      <input
        data-testid="door-login-code"
        type="password"
        required
        autoComplete="off"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        className="w-full bg-[#050208] border border-[#2a1f3d] rounded-xl px-4 py-3 text-[#f5f0ff] tracking-[0.3em] focus:border-[#9b30ff] focus:outline-none"
      />
      {error && (
        <p data-testid="door-login-error" className="mt-3 text-sm text-[#ff6b8a]">
          {error}
        </p>
      )}
      <button
        type="submit"
        data-testid="door-login-submit"
        disabled={loading}
        className="mt-6 w-full flex items-center justify-center gap-2 bg-[#9b30ff] hover:bg-[#b048ff] disabled:opacity-50 text-white text-xs tracking-[0.3em] uppercase py-3.5 rounded-full transition-colors duration-300"
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        Entrar
      </button>
    </form>
  );
};
