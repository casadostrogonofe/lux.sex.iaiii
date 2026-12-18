import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getTheme } from "../config/themes";

const mocks = vi.hoisted(() => ({ theme: null }));

vi.mock("../hooks/useSiteTheme", () => ({
  useSiteTheme: () => mocks.theme,
}));

import SeasonalDecorations from "./SeasonalDecorations";

afterEach(cleanup);

describe("SeasonalDecorations", () => {
  it("não renderiza nada quando o tema é 'none'", () => {
    mocks.theme = getTheme("none");
    const { container } = render(<SeasonalDecorations />);
    expect(container.firstChild).toBeNull();
  });

  it.each(["natal", "pascoa", "orgulhoLGBT"])(
    "renderiza o tema %s com partículas",
    (id) => {
      mocks.theme = getTheme(id);
      const { getByTestId, container } = render(<SeasonalDecorations />);
      expect(getByTestId(`seasonal-theme-${id}`)).toBeTruthy();
      expect(container.querySelectorAll("span").length).toBeGreaterThan(0);
    },
  );
});
