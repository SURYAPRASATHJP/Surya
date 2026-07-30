import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The hard requirement from PROJECT_SPEC Phase 1 is that the hero accent
 * renders NOTHING and starts NO animation loop under
 * `prefers-reduced-motion: reduce` - not "render, then pause".
 *
 * jsdom has no WebGL, so `three` is mocked entirely and we assert on whether
 * the WebGLRenderer constructor is ever reached. The "motion allowed" case is
 * asserted too, so a bug that disabled the scene unconditionally would fail
 * this suite rather than silently passing it.
 */

const webGLRendererSpy = vi.fn();
const disposeSpy = vi.fn();

vi.mock("three", () => {
  class FakeRenderer {
    domElement = document.createElement("canvas");
    constructor(...args: unknown[]) {
      webGLRendererSpy(...args);
    }
    getContext() {
      return {};
    }
    setPixelRatio() {}
    setSize() {}
    setClearColor() {}
    render() {}
    dispose() {
      disposeSpy();
    }
  }
  class FakeGeometry {
    setAttribute() {}
    dispose() {
      disposeSpy();
    }
  }
  class FakeMaterial {
    dispose() {
      disposeSpy();
    }
  }
  return {
    WebGLRenderer: FakeRenderer,
    BufferGeometry: FakeGeometry,
    PointsMaterial: FakeMaterial,
    BufferAttribute: class {},
    Color: class {},
    Points: class {
      rotation = { x: 0, y: 0 };
    },
    Scene: class {
      add() {}
      remove() {}
    },
    PerspectiveCamera: class {
      position = { z: 0 };
      aspect = 1;
      updateProjectionMatrix() {}
    },
  };
});

function mockMatchMedia(prefersReduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("prefers-reduced-motion") ? prefersReduce : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
      onchange: null,
    })),
  );
}

beforeEach(() => {
  webGLRendererSpy.mockClear();
  disposeSpy.mockClear();
  // The component uses these; jsdom lacks them.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("requestAnimationFrame", vi.fn().mockReturnValue(1));
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("HeroParticleField under prefers-reduced-motion: reduce", () => {
  it("never constructs a WebGL renderer", async () => {
    mockMatchMedia(true);
    const { default: HeroParticleField } = await import("./HeroParticleField");

    render(<HeroParticleField />);

    expect(webGLRendererSpy).not.toHaveBeenCalled();
  });

  it("renders no canvas at all", async () => {
    mockMatchMedia(true);
    const { default: HeroParticleField } = await import("./HeroParticleField");

    const { container } = render(<HeroParticleField />);

    expect(container.querySelector("canvas")).toBeNull();
  });

  it("starts no animation loop", async () => {
    mockMatchMedia(true);
    const { default: HeroParticleField } = await import("./HeroParticleField");

    render(<HeroParticleField />);

    expect(window.requestAnimationFrame).not.toHaveBeenCalled();
  });
});

describe("HeroParticleField when motion is allowed", () => {
  it("does construct the renderer, so the reduced-motion tests are meaningful", async () => {
    mockMatchMedia(false);
    const { default: HeroParticleField } = await import("./HeroParticleField");

    render(<HeroParticleField />);

    expect(webGLRendererSpy).toHaveBeenCalledTimes(1);
  });

  it("disposes GPU resources on unmount", async () => {
    mockMatchMedia(false);
    const { default: HeroParticleField } = await import("./HeroParticleField");

    const { unmount } = render(<HeroParticleField />);
    expect(webGLRendererSpy).toHaveBeenCalledTimes(1);

    disposeSpy.mockClear();
    unmount();

    // geometry, material and renderer each dispose.
    expect(disposeSpy.mock.calls.length).toBeGreaterThanOrEqual(3);
  });
});

describe("HeroParticleField decoration semantics", () => {
  it("is hidden from assistive tech and cannot trap pointer events", async () => {
    mockMatchMedia(false);
    const { default: HeroParticleField } = await import("./HeroParticleField");

    const { container } = render(<HeroParticleField />);
    const root = container.firstElementChild as HTMLElement;

    expect(root.getAttribute("aria-hidden")).toBe("true");
    expect(root.className).toContain("pointer-events-none");
  });
});
