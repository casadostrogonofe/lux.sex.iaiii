import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { HeroBackground } from "./HeroBackground";

afterEach(cleanup);

describe("HeroBackground", () => {
  it("renderiza o gradiente padrão sem camada", () => {
    const { getByTestId, queryByTestId } = render(
      <HeroBackground media={{ type: "default" }} overlay={null} />,
    );
    expect(getByTestId("hero-bg-default")).toBeTruthy();
    expect(queryByTestId("hero-background-overlay")).toBeNull();
  });

  it("renderiza imagem com camada", () => {
    const { getByTestId } = render(
      <HeroBackground media={{ type: "image", url: "https://x/a.png" }} overlay="rgba(0,0,0, 0.3)" />,
    );
    expect(getByTestId("hero-background-img").getAttribute("src")).toBe("https://x/a.png");
    expect(getByTestId("hero-background-overlay")).toBeTruthy();
  });

  it("renderiza vídeo mudo em loop", () => {
    const { getByTestId } = render(
      <HeroBackground media={{ type: "video", url: "https://x/v.mp4" }} overlay={null} />,
    );
    const video = getByTestId("hero-background-video");
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
  });
});
