// From ultron/web, src/test/render.tsx; changed: no adapter; goes to an address.
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement | null = null;

export function render(node: ReactNode): HTMLElement {
  const el = document.body.appendChild(document.createElement("div"));
  const r = createRoot(el);
  act(() => r.render(node));
  host = el;
  root = r;
  return el;
}

export const go = (hash: string) => act(async () => {
  window.location.hash = hash;
  window.dispatchEvent(new Event("hashchange"));
});

export function unmount(): void {
  act(() => root?.unmount());
  host?.remove();
  root = host = null;
}
