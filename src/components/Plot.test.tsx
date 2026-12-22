// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { render, unmount } from "@/test/render";
import { Plot } from "./Plot";

afterEach(unmount);

const base = { kind: "plot", caption: "Legenda", description: "Duas setas em ângulo reto.", x: "x", y: "y", sameScale: true, lines: [], arrows: [] } as const;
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
