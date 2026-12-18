import { describe, expect, it } from "vitest";
import { resolveHeroStyle } from "./heroStyle";

describe("resolveHeroStyle", () => {
  it("mantém o fundo padrão e fonte clara sem configuração", () => {
    const s = resolveHeroStyle(null);
    expect(s.media.type).toBe("default");
    expect(s.overlay).toBeNull();
    expect(s.colors.title).toBe("#f5f0ff");
  });

  it("usa imagem com camada de escurecimento limitada a 80%", () => {
    const s = resolveHeroStyle({
      heroBackgroundType: "image",
      heroImage: "https://cdn.sanity.io/a.jpg",
      heroOverlayIntensity: 95,
    });
    expect(s.media).toEqual({ type: "image", url: "https://cdn.sanity.io/a.jpg" });
    expect(s.overlay).toBe("rgba(0,0,0, 0.8)");
  });

  it("usa vídeo com clareamento e fonte escura", () => {
    const s = resolveHeroStyle({
      heroBackgroundType: "video",
      heroVideo: "https://cdn.sanity.io/v.mp4",
      heroOverlayMode: "lighten",
      heroOverlayIntensity: 30,
      heroTextTone: "dark",
    });
    expect(s.media.type).toBe("video");
    expect(s.overlay).toBe("rgba(255,255,255, 0.3)");
    expect(s.colors.title).toBe("#120a1f");
  });

  it("cor personalizada válida tem prioridade; inválida é ignorada", () => {
    expect(resolveHeroStyle({ heroTextColor: "#ff0066" }).colors.title).toBe("#ff0066");
    expect(resolveHeroStyle({ heroTextColor: "vermelho" }).colors.title).toBe("#f5f0ff");
  });

  it("volta ao padrão se o tipo for imagem sem arquivo", () => {
    expect(resolveHeroStyle({ heroBackgroundType: "image" }).media.type).toBe("default");
  });
});
