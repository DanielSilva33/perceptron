// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { render, unmount } from "@/test/render";
import { Plot } from "./Plot";

afterEach(unmount);

const base = { kind: "plot", caption: "Legenda", description: "Duas setas em ângulo reto.", x: "x", y: "y", sameScale: true, lines: [], arrows: [], points: [] } as const;
const ends = (el: Element) => [...el.querySelectorAll(".plot-arrow line")].map((l) => ["x1", "y1", "x2", "y2"].map((a) => Number(l.getAttribute(a))));

it("draws a right angle as a right angle, with y upwards", () => {
  const el = render(<Plot plot={{ ...base, arrows: [{ label: "a", from: [0, 0], to: [2, 1] }, { label: "b", from: [0, 0], to: [-1, 2] }] }} />);
  const [a = [], b = []] = ends(el).map(([x1 = 0, y1 = 0, x2 = 0, y2 = 0]) => [x2 - x1, y2 - y1]);
  const [ax = 0, ay = 0] = a;
  const [bx = 0, by = 0] = b;
  expect(ax).toBeGreaterThan(0);
  expect(ay).toBeLessThan(0);
  expect(Math.abs(ax * bx + ay * by) / (Math.hypot(ax, ay) * Math.hypot(bx, by))).toBeLessThan(0.01);
  expect(el.querySelector("svg")?.getAttribute("aria-label")).toBe("Duas setas em ângulo reto.");
});

it("draws a point where it happened, and its error down to what the model gives", () => {
  const el = render(<Plot plot={{ ...base, sameScale: false, lines: [{ label: "l", points: [[0, 0], [4, 4]] }], points: [{ label: "a", at: [2, 4], expected: 2 }, { label: "b", at: [4, 4], expected: null }] }} />);
  const [a, b] = [...el.querySelectorAll(".plot-point")];
  const n = (e: Element | null | undefined, name: string) => Number(e?.getAttribute(name));
  const [line, dot] = [a?.querySelector("line"), a?.querySelector("circle")];
  expect([n(line, "x1"), n(line, "y1"), n(line, "x2")]).toEqual([n(dot, "cx"), n(dot, "cy"), n(dot, "cx")]);
  // Half way down to zero, which is where the line passes.
  expect(n(line, "y2")).toBe((n(dot, "cy") + 230) / 2);
  expect(b?.querySelector("line")).toBeNull();
});

it("writes the name of a line that ends flat above it, and of any other beside its end", () => {
  const el = render(<Plot plot={{ ...base, sameScale: false, lines: [{ label: "flat", points: [[0, 4], [4, 4]] }, { label: "up", points: [[0, 0], [4, 4]] }] }} />);
  // Both end at the top right, 30 from the edge.
  expect([...el.querySelectorAll(".plot-line text")].map((t) => Number(t.getAttribute("y")))).toEqual([24, 34]);
});

it.each([
  ["on the x axis", [500, 0], [-3, 0], [9, 0]],
  ["on the y axis", [0, 500], [0, -3], [0, 9]],
  ["off both axes", [500, -40], [-3, 700], [9, 9]],
] as const)("keeps all it draws inside, with the points %s", (_, from, to, end) => {
  const el = render(<Plot plot={{ ...base, sameScale: false, arrows: [{ label: "a", from, to }], lines: [{ label: "l", points: [[0, 0], end] }] }} />);
  const drawn = [...ends(el).flat(), ...(el.querySelector("polyline")?.getAttribute("points") ?? "").split(/[ ,]/).map(Number)];
  expect(drawn).toHaveLength(8);
  expect(el.querySelector("svg")?.getAttribute("viewBox")).toBe("0 0 420 260");
  // x and y take turns, and each has its own limit.
  expect(drawn.filter((n, i) => !(n >= 0 && n <= (i % 2 === 0 ? 420 : 260)))).toEqual([]);
});
