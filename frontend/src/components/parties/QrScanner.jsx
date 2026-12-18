import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, CameraOff } from "lucide-react";

const REGION_ID = "door-qr-region";

// Camera QR reader; calls onScan(code) once per distinct code, with a short cooldown.
export const QrScanner = ({ onScan }) => {
  const [active, setActive] = useState(false);
  const [error, setError] = useState("");
  const scanner = useRef(null);
  const last = useRef({ code: "", at: 0 });
  const handler = useRef(onScan);
  handler.current = onScan;

  useEffect(() => {
    if (!active) return undefined;
    const qr = new Html5Qrcode(REGION_ID);
    scanner.current = qr;
    qr.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: { width: 240, height: 240 } },
      (text) => {
        const now = Date.now();
        if (text === last.current.code && now - last.current.at < 4000) return;
        last.current = { code: text, at: now };
        handler.current(text.trim());
      },
      () => {},
    ).catch(() => {
      setError("Não foi possível abrir a câmera. Permita o acesso ou digite o código.");
      setActive(false);
    });
    return () => {
      if (qr.isScanning) qr.stop().catch(() => {});
    };
  }, [active]);

  return (
    <div data-testid="qr-scanner">
      <div
        id={REGION_ID}
        className={`rounded-2xl overflow-hidden bg-black ${active ? "min-h-[260px]" : "hidden"}`}
      />
      <button
        type="button"
        data-testid="qr-scanner-toggle"
        onClick={() => {
          setError("");
          setActive((v) => !v);
        }}
        className="mt-4 w-full flex items-center justify-center gap-2 border border-[#9b30ff] text-[#b48cff] hover:bg-[#9b30ff]/10 text-xs tracking-[0.3em] uppercase py-3.5 rounded-full transition-colors duration-300"
      >
        {active ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
        {active ? "Fechar câmera" : "Ler QR code"}
      </button>
      {error && (
        <p data-testid="qr-scanner-error" className="mt-3 text-sm text-[#ff6b8a]">
          {error}
        </p>
      )}
    </div>
  );
};
