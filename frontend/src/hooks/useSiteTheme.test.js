import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ fetch: vi.fn() }));

vi.mock("../sanity/client", () => ({
  sanityClient: {
    withConfig: () => ({ fetch: mocks.fetch }),
  },
}));

import { resolveThemeId } from "./useSiteTheme";

describe("resolveThemeId", () => {
  it("prioriza o tema definido no Sanity quando válido", () => {
    expect(resolveThemeId("carnaval")).toBe("carnaval");
    expect(resolveThemeId("natal")).toBe("natal");
  });

  it("retorna 'none' para valores inválidos sem fallback de env", () => {
    expect(resolveThemeId("qualquer")).toBe("none");
    expect(resolveThemeId(null)).toBe("none");
  });
});
