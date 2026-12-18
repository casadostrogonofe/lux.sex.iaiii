import { describe, expect, it } from "vitest";
import { THEMES, THEME_IDS, getTheme } from "./themes";

describe("themes config", () => {
  it("inclui todas as datas principais", () => {
    for (const id of [
      "natal",
      "anoNovo",
      "carnaval",
      "independencia",
      "diaDasCriancas",
      "diaDasMaes",
      "diaDosPais",
    ]) {
      expect(THEME_IDS).toContain(id);
      expect(THEMES[id].particles).toBeTruthy();
    }
  });

  it("getTheme retorna o tema pedido e cai em 'none' para id inválido", () => {
    expect(getTheme("natal").id).toBe("natal");
    expect(getTheme("inexistente").id).toBe("none");
  });
});
