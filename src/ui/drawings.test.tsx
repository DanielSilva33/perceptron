// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { render, unmount } from "@/test/render";
import { Bars, Network, ShadeGrid } from ".";
import { STRONGEST } from "./ShadeGrid";
import drawing from "./Drawing.css?raw";
import bars from "./Bars.css?raw";
import grid from "./ShadeGrid.css?raw";
import network from "./Network.css?raw";
import tokens from "./tokens.css?raw";

afterEach(unmount);

describe("Bars", () => {
  it("draws each amount from zero, in proportion to the most of its group", () => {
    const el = render(<Bars groups={[
      { title: "Tokens", most: 2000, bars: [{ label: "Entrada", value: 2000, text: "2.000" }, { label: "Saída", value: 500, text: "500" }] },
      { title: "Preço", most: 4, bars: [{ label: "Entrada", value: 0, text: "0" }, { label: "Saída", value: 1, text: "1" }] },
    ]} />);
    expect([...el.querySelectorAll("rect")].map((r) => r.getAttribute("width"))).toEqual(["100%", "25%", "0%", "25%"]);
    expect(el.querySelectorAll("rect[x]")).toHaveLength(0);
  });

  it("is a named list for a screen reader, with each name and number, and hides the bars", () => {
    const el = render(<Bars groups={[{ title: "Chance", most: 100, bars: [{ label: "sim", value: 90, text: "90%" }, { label: "não", value: 10, text: "10%" }] }]} />);
    const list = el.querySelector("ul");
    expect(document.getElementById(list?.getAttribute("aria-labelledby") ?? "")?.textContent).toBe("Chance");
    expect([...el.querySelectorAll("li")].map((li) => li.textContent)).toEqual(["sim 90%", "não 10%"]);
    expect([...el.querySelectorAll("svg")].every((s) => s.getAttribute("aria-hidden") === "true")).toBe(true);
  });
});

describe("ShadeGrid", () => {
  const rows = [{ label: "um", cells: [{ value: 1, text: "1" }, { value: -0.5, text: "−0,5" }] }, { label: "dois", cells: [{ value: 0, text: "0" }, { value: null, text: "futuro" }] }];

  it("shades by the distance from zero, and tells a minus and a place with no value apart", () => {
    const el = render(<ShadeGrid corner="Quem" most={1} columns={["a", "b"]} rows={rows} />);
    const cells = [...el.querySelectorAll("td")];
    expect(cells.map((c) => c.getAttribute("data-sign"))).toEqual(["plus", "minus", "plus", "none"]);
    expect(cells.map((c) => c.querySelector("rect")?.getAttribute("fill-opacity"))).toEqual([String(STRONGEST), String(STRONGEST / 2), "0", undefined]);
  });

  it("is a table for a screen reader, with a heading for each row and column and the number in each cell", () => {
    const el = render(<ShadeGrid corner="Quem" most={1} columns={["a", "b"]} rows={rows} />);
    expect([...el.querySelectorAll('th[scope="col"]')].map((h) => h.textContent)).toEqual(["Quem", "a", "b"]);
    expect([...el.querySelectorAll('th[scope="row"]')].map((h) => h.textContent)).toEqual(["um", "dois"]);
    expect([...el.querySelectorAll("td")].map((c) => c.textContent)).toEqual(["1", "−0,5", "0", "futuro"]);
  });
});

describe("Network", () => {
  const layers = [[{ label: "x", value: "2" }, { label: "z", value: "5" }], [{ label: "y", value: "6" }]];
  const draw = (links: { from: string; to: string; label: string }[]) => render(<Network description="x vai para y." layers={layers} links={links} />);
  const x = (e: Element | null, name: string) => Number(e?.getAttribute(name));

  it("joins two circles from edge to edge, to either side, and leaves out what goes nowhere", () => {
    const el = draw([{ from: "x", to: "y", label: "3" }, { from: "y", to: "z", label: "4" }, { from: "x", to: "nada", label: "9" }]);
    const [there, back, ...rest] = [...el.querySelectorAll(".network-link line")];
    expect(rest).toEqual([]);
    expect(x(there ?? null, "x2")).toBeGreaterThan(x(there ?? null, "x1"));
    expect(x(back ?? null, "x2")).toBeLessThan(x(back ?? null, "x1"));
    const circle = el.querySelector("circle");
    const gap = Math.hypot(x(there ?? null, "x1") - x(circle, "cx"), x(there ?? null, "y1") - x(circle, "cy"));
    expect(Math.abs(gap - x(circle, "r"))).toBeLessThan(0.2);
  });

  it("is one image for a screen reader, with the text that says it, and shows every word", () => {
    const el = draw([{ from: "x", to: "y", label: "3" }]);
    expect(el.querySelector("svg")?.getAttribute("role")).toBe("img");
    expect(el.querySelector("svg")?.getAttribute("aria-label")).toBe("x vai para y.");
    expect([...el.querySelectorAll("text")].map((t) => t.textContent)).toEqual(["3", "2", "x", "5", "z", "6", "y"]);
  });
});

describe("the contrast of what is drawn", () => {
  type Colour = readonly [number, number, number];
  const colour = (name: string): Colour => {
    const hex = new RegExp(`--${name}: #([0-9a-f]{6});`).exec(tokens)?.[1] ?? "";
    expect(hex).toHaveLength(6);
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) as unknown as Colour;
  };
  const light = (c: Colour) => {
    const [r = 0, g = 0, b = 0] = c.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: Colour, b: Colour) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
  const over = (top: Colour, under: Colour, much: number) => top.map((v, i) => v * much + (under[i] ?? 0) * (1 - much)) as unknown as Colour;
  /** The token a rule uses, so the test follows the style sheet. */
  const uses = (css: string, rule: string) => new RegExp(`${rule.replace(/[.[\]]/g, "\\$&")} \\{[^}]*?(?:fill|stroke|color): var\\(--([\\w-]+)\\)`).exec(css)?.[1] ?? `nothing at ${rule}`;

  it("has 3 to 1 for each line and bar", () => {
    const surface = colour("surface-2");
    for (const [css, rule] of [[bars, ".bars-bar rect"], [bars, ".bars-bar line"], [network, ".network-link line"], [network, ".network-head"]] as const) {
      expect(contrast(colour(uses(css, rule)), surface), rule).toBeGreaterThanOrEqual(3);
    }
    expect(network).toContain("circle { fill: var(--surface); stroke: var(--info);");
    expect(contrast(colour("info"), surface)).toBeGreaterThanOrEqual(3);
  });

  it("has 4.5 to 1 for each word, also on the strongest shade", () => {
    const surface = colour("surface-2");
    expect(contrast(colour(uses(drawing, ".drawing-svg text")), surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colour(uses(bars, ".bars-title")), surface)).toBeGreaterThanOrEqual(4.5);
    for (const rule of [".shade-grid td svg rect", '.shade-grid td[data-sign="minus"] svg rect']) {
      expect(contrast(colour("text"), over(colour(uses(grid, rule)), surface, STRONGEST)), rule).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(colour("muted"), colour("bg"))).toBeGreaterThanOrEqual(4.5);
  });
});
