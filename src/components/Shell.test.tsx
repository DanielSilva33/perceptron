// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useRoute } from "@/lib/router";
import { go, render, unmount } from "@/test/render";
import { text } from "@/text";
import { Shell } from "./Shell";

function Broken(): never {
  throw new Error("broken on purpose");
}

function Site() {
  const route = useRoute();
  return <Shell route={route} page="" stages={[]}>{route.name === "library" ? <Broken /> : <h1>{route.name}</h1>}</Shell>;
}

beforeEach(() => {
  window.location.hash = "";
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  unmount();
  vi.restoreAllMocks();
});

describe("Shell", () => {
  it("ends every page with the licence and the repository, and no link to the licence texts", async () => {
    const el = render(<Site />);
    for (const hash of ["#/", "#/library"]) {
      await go(hash);
      const foot = el.querySelector("footer");
      expect(foot?.textContent).toContain(text.footer.code);
      expect([...(foot?.querySelectorAll("a") ?? [])].map((a) => a.href)).toEqual([
        "https://creativecommons.org/licenses/by/4.0/deed.pt-br",
        "https://github.com/DanielSilva33/perceptron",
      ]);
    }
  });

  it("keeps the menu when a page breaks, says what broke, and shows the next page", async () => {
    const el = render(<Site />);
    await go("#/library");
    expect(el.querySelector('[role="alert"] h1')?.textContent).toBe(text.broken.title);
    expect(el.querySelector('[role="alert"] code')?.textContent).toBe("broken on purpose");
    expect(el.querySelectorAll("nav a")).toHaveLength(3);
    expect(el.querySelectorAll("main")).toHaveLength(1);

    await go("#/glossary");
    expect(el.querySelector('[role="alert"]')).toBeNull();
    expect(el.querySelector("h1")?.textContent).toBe("glossary");
  });
});
