import { describe, expect, it } from "vitest";
import { pickHeroConfig, resolveHeroStyle } from "./heroStyle";

describe("resolveHeroStyle", () => {
  it("mantém o fundo padrão e fonte clara sem configuração", () => {
    const s = resolveHeroStyle(null);
    expect(s.media.type).toBe("default");
    expect(s.mobileMedia.type).toBe("default");
    expect(s.overlay).toBeNull();
    expect(s.colors.title).toBe("#f5f0ff");
  });

  it("usa imagem com camada de escurecimento limitada a 80%", () => {
    const s = resolveHeroStyle({ type: "image", image: "https://cdn/a.jpg", overlayIntensity: 95 });
    expect(s.media).toEqual({ type: "image", url: "https://cdn/a.jpg" });
    expect(s.mobileMedia).toEqual(s.media);
    expect(s.overlay).toBe("rgba(0,0,0, 0.8)");
  });

  it("usa vídeo com clareamento e fonte escura", () => {
    const s = resolveHeroStyle({
      type: "video",
      video: "https://cdn/v.mp4",
      overlayMode: "lighten",
      overlayIntensity: 30,
      textTone: "dark",
    });
    expect(s.media.type).toBe("video");
    expect(s.overlay).toBe("rgba(255,255,255, 0.3)");
    expect(s.colors.title).toBe("#120a1f");
  });

  it("usa arquivo próprio para celular quando enviado", () => {
    const s = resolveHeroStyle({
      type: "video",
      video: "https://cdn/v.mp4",
      mobileImage: "https://cdn/m.jpg",
    });
    expect(s.mobileMedia).toEqual({ type: "image", url: "https://cdn/m.jpg" });
  });

  it("cor personalizada válida tem prioridade; inválida é ignorada", () => {
    expect(resolveHeroStyle({ textColor: "#ff0066" }).colors.title).toBe("#ff0066");
    expect(resolveHeroStyle({ textColor: "vermelho" }).colors.title).toBe("#f5f0ff");
  });

  it("volta ao padrão se o tipo for imagem sem arquivo", () => {
    expect(resolveHeroStyle({ type: "image" }).media.type).toBe("default");
  });
});

describe("pickHeroConfig", () => {
  const settings = {
    general: { type: "image", image: "https://cdn/geral.jpg" },
    themes: [
      { theme: "natal", type: "image", image: "https://cdn/natal.jpg", textTone: "dark" },
      { theme: "pascoa", type: "image" },
    ],
  };

  it("usa a arte do tema ativo", () => {
    expect(pickHeroConfig(settings, "natal").image).toBe("https://cdn/natal.jpg");
  });

  it("volta ao fundo geral se o tema não tem arquivo ou não está cadastrado", () => {
    expect(pickHeroConfig(settings, "pascoa").image).toBe("https://cdn/geral.jpg");
    expect(pickHeroConfig(settings, "carnaval").image).toBe("https://cdn/geral.jpg");
    expect(pickHeroConfig(null, "natal")).toEqual({});
  });
});
