import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AnimatedSection } from "../animated-section";

type ObserverEntry = { isIntersecting: boolean };

/** jsdom não tem IntersectionObserver: guarda o callback para o teste disparar. */
class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];
  readonly observed: Element[] = [];
  isDisconnected = false;

  constructor(private readonly callback: (entries: ObserverEntry[]) => void) {
    FakeIntersectionObserver.instances.push(this);
  }

  observe(element: Element): void {
    this.observed.push(element);
  }

  disconnect(): void {
    this.isDisconnected = true;
  }

  trigger(isIntersecting: boolean): void {
    this.callback([{ isIntersecting }]);
  }
}

const VIEWPORT_HEIGHT = 800;

let container: HTMLDivElement;
let root: Root;

function mountAt(top: number): HTMLElement {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
    top,
  } as DOMRect);

  act(() => {
    root.render(
      <AnimatedSection delay={0.2}>
        <p>Conteúdo</p>
      </AnimatedSection>,
    );
  });

  const wrapper = container.firstElementChild;
  if (!(wrapper instanceof HTMLElement)) throw new Error("nada renderizado");
  return wrapper;
}

function isWaitingForView(element: HTMLElement): boolean {
  return element.classList.contains("reveal-pending");
}

beforeEach(() => {
  FakeIntersectionObserver.instances = [];
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
  vi.stubGlobal("innerHeight", VIEWPORT_HEIGHT);
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("AnimatedSection", () => {
  it("sai visível no HTML do servidor, sem esperar a hidratação", () => {
    const html: string = renderToString(
      <AnimatedSection delay={0.2}>
        <p>Conteúdo</p>
      </AnimatedSection>,
    );

    expect(html).toContain("Conteúdo");
    expect(html).not.toMatch(/opacity:\s*0/);
    expect(html).not.toContain("reveal-pending");
    expect(html).toContain("animation-delay:0.2s");
  });

  it("não esconde o que já está na tela ao carregar", () => {
    const element: HTMLElement = mountAt(120);

    expect(isWaitingForView(element)).toBe(false);
    expect(FakeIntersectionObserver.instances).toHaveLength(0);
  });

  it("esconde o que está abaixo da dobra até entrar na tela", () => {
    const element: HTMLElement = mountAt(VIEWPORT_HEIGHT + 400);

    expect(isWaitingForView(element)).toBe(true);

    const [observer] = FakeIntersectionObserver.instances;
    expect(observer?.observed).toContain(element);

    act(() => observer?.trigger(false));
    expect(isWaitingForView(element)).toBe(true);

    act(() => observer?.trigger(true));
    expect(isWaitingForView(element)).toBe(false);
    expect(observer?.isDisconnected).toBe(true);
  });
});
