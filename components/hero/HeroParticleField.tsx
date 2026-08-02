"use client";

import { useEffect, useRef } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  WebGLRenderer,
} from "three";

// Subtle background accent only - see CLAUDE.md ("when in doubt, do not add
// an animation"). Low particle count, low opacity, very slow drift. This is
// never allowed to compete with the hero copy sitting on top of it.
const PARTICLE_COUNT = 180;
const FIELD_WIDTH = 10;
const FIELD_HEIGHT = 6;
const FIELD_DEPTH = 6;
const ROTATION_SPEED_Y = 0.000025; // radians / ms - a full turn takes ~4 minutes
const ROTATION_SPEED_X = 0.000009;
const MAX_PIXEL_RATIO = 2;

/**
 * The field's whole job is to make black feel deep - it has no job on a
 * white background, so it doesn't render at all in light mode rather than
 * trying to look good there. That also sidesteps the "what colour on white"
 * question entirely: the scene only ever exists in dark, so reading
 * `--accent` at setup time always resolves to the dark value.
 *
 * Colour comes from the CSS custom property rather than a literal so it
 * can't drift from globals.css - Three.js can't consume a CSS var directly,
 * but it can read the resolved value off the DOM.
 */
function readAccentColor(): Color {
  const channels = getComputedStyle(document.documentElement)
    .getPropertyValue("--accent")
    .trim()
    .split(/\s+/)
    .map(Number);
  const [r, g, b] = channels;
  return new Color(r / 255, g / 255, b / 255);
}

/**
 * Imperative Three.js scene. Deliberately NOT built on react-three-fiber
 * (not installed, and this is intentionally small/self-contained) so the
 * only bundle cost is the handful of named `three` exports imported above.
 */
export default function HeroParticleField() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduceMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    // Fallback path only: once the theme toggle sets data-theme explicitly,
    // the MutationObserver below is what actually reacts to it.
    const prefersLightQuery = window.matchMedia("(prefers-color-scheme: light)");

    let canvas: HTMLCanvasElement | null = null;
    let renderer: WebGLRenderer | null = null;
    let geometry: BufferGeometry | null = null;
    let material: PointsMaterial | null = null;
    let scene: Scene | null = null;
    let camera: PerspectiveCamera | null = null;
    let points: Points | null = null;
    let rafId: number | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;
    let isIntersecting = false;
    let isTabVisible = document.visibilityState === "visible";
    let active = false; // whether a scene is currently mounted

    // Mirrors the resolved-theme logic in globals.css: an explicit
    // data-theme attribute wins, and its absence falls back to the OS
    // preference.
    function isLightTheme() {
      const attr = document.documentElement.getAttribute("data-theme");
      if (attr === "dark") return false;
      if (attr === "light") return true;
      return prefersLightQuery.matches;
    }

    function sceneAllowed() {
      return !reduceMotionQuery.matches && !isLightTheme();
    }

    function stopLoop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function shouldAnimate() {
      return active && isIntersecting && isTabVisible;
    }

    function tick() {
      rafId = null;
      if (!shouldAnimate() || !renderer || !scene || !camera || !points) {
        return;
      }
      points.rotation.y += ROTATION_SPEED_Y * 16;
      points.rotation.x += ROTATION_SPEED_X * 16;
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    }

    function startLoopIfDue() {
      if (shouldAnimate() && rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function handleResize() {
      if (!renderer || !camera || !container) return;
      const width = container.clientWidth || 1;
      const height = container.clientHeight || 1;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }

    function handleVisibilityChange() {
      isTabVisible = document.visibilityState === "visible";
      if (isTabVisible) {
        startLoopIfDue();
      } else {
        stopLoop();
      }
    }

    function handleContextLost(event: Event) {
      // Prevent the default behaviour (context loss propagating as an
      // error) and simply stop animating rather than throwing.
      event.preventDefault();
      stopLoop();
    }

    function handleContextRestored() {
      startLoopIfDue();
    }

    function teardownScene() {
      stopLoop();

      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      if (intersectionObserver) {
        intersectionObserver.disconnect();
        intersectionObserver = null;
      }

      document.removeEventListener("visibilitychange", handleVisibilityChange);

      if (canvas) {
        canvas.removeEventListener("webglcontextlost", handleContextLost);
        canvas.removeEventListener(
          "webglcontextrestored",
          handleContextRestored,
        );
      }

      geometry?.dispose();
      material?.dispose();
      renderer?.dispose();

      if (canvas && container && canvas.parentElement === container) {
        container.removeChild(canvas);
      }

      geometry = null;
      material = null;
      renderer = null;
      scene = null;
      camera = null;
      points = null;
      canvas = null;
      active = false;
    }

    function setupScene() {
      if (active || !container) return;

      // Check reduced-motion and theme BEFORE creating the renderer and bail
      // out entirely - not "render then pause".
      if (!sceneAllowed()) return;

      try {
        const width = container.clientWidth || 1;
        const height = container.clientHeight || 1;

        renderer = new WebGLRenderer({
          alpha: true,
          antialias: false,
          powerPreference: "low-power",
        });
        canvas = renderer.domElement;

        if (!renderer.getContext()) {
          // WebGL unavailable - render nothing rather than throwing.
          renderer = null;
          canvas = null;
          return;
        }

        renderer.setPixelRatio(
          Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO),
        );
        renderer.setSize(width, height, false);
        renderer.setClearColor(0x000000, 0);

        scene = new Scene();
        camera = new PerspectiveCamera(55, width / height, 0.1, 50);
        camera.position.z = 5;

        const positions = new Float32Array(PARTICLE_COUNT * 3);
        for (let i = 0; i < PARTICLE_COUNT; i += 1) {
          positions[i * 3] = (Math.random() - 0.5) * FIELD_WIDTH;
          positions[i * 3 + 1] = (Math.random() - 0.5) * FIELD_HEIGHT;
          positions[i * 3 + 2] = (Math.random() - 0.5) * FIELD_DEPTH;
        }

        geometry = new BufferGeometry();
        geometry.setAttribute("position", new BufferAttribute(positions, 3));

        material = new PointsMaterial({
          color: readAccentColor(),
          size: 0.028,
          sizeAttenuation: true,
          transparent: true,
          opacity: 0.32,
          depthWrite: false,
        });

        points = new Points(geometry, material);
        scene.add(points);

        container.appendChild(canvas);

        canvas.addEventListener("webglcontextlost", handleContextLost, false);
        canvas.addEventListener(
          "webglcontextrestored",
          handleContextRestored,
          false,
        );

        resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(container);

        intersectionObserver = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            isIntersecting = entry?.isIntersecting ?? false;
            if (isIntersecting) {
              startLoopIfDue();
            } else {
              stopLoop();
            }
          },
          { threshold: 0.01 },
        );
        intersectionObserver.observe(container);

        document.addEventListener("visibilitychange", handleVisibilityChange);

        active = true;
        startLoopIfDue();
      } catch {
        // Any WebGL failure: render nothing rather than throwing.
        teardownScene();
      }
    }

    // Same reconciliation for both triggers: reduced-motion changing mid
    // session and the theme toggle flipping data-theme both just mean
    // "re-check whether the scene should exist right now".
    function syncSceneToEnvironment() {
      if (sceneAllowed()) {
        setupScene();
      } else {
        teardownScene();
      }
    }

    setupScene();
    reduceMotionQuery.addEventListener("change", syncSceneToEnvironment);
    prefersLightQuery.addEventListener("change", syncSceneToEnvironment);

    // The header's theme toggle flips data-theme on <html> directly; this is
    // the path that actually fires on a runtime switch, not just on load.
    const themeObserver = new MutationObserver(syncSceneToEnvironment);
    themeObserver.observe(document.documentElement, {
      attributeFilter: ["data-theme"],
    });

    return () => {
      reduceMotionQuery.removeEventListener("change", syncSceneToEnvironment);
      prefersLightQuery.removeEventListener("change", syncSceneToEnvironment);
      themeObserver.disconnect();
      teardownScene();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full"
    />
  );
}
