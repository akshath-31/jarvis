import React, { useState, useRef, Suspense, lazy, useCallback } from "react";

// Lazy-load the Spline component (~500KB+) per skill best practices
const Spline = lazy(() => import("@splinetool/react-spline"));

const SCENE_URL =
  "https://prod.spline.design/9idkBnbsLFknI0c8/scene.splinecode";

/* ── Loading Screen ─────────────────────────────────────────── */
function JarvisLoader() {
  return (
    <div className="jarvis-loader">
      <div className="jarvis-loader-title">J.A.R.V.I.S</div>
      <div className="jarvis-loader-subtitle">Initializing systems</div>
      <div className="jarvis-loader-ring" />
    </div>
  );
}

/* ── Main Avatar Component ──────────────────────────────────── */
export default function Avatar({ assistantState }) {
  const [sceneLoaded, setSceneLoaded] = useState(false);
  const splineRef = useRef(null);
  const containerRef = useRef(null);

  // Remove "Built with Spline" watermark elements from the DOM entirely
  const removeSplineWatermark = useCallback(() => {
    const root = document.body || containerRef.current;
    if (!root) return;

    // Find all anchor tags linking to Spline
    const links = root.querySelectorAll('a[href*="spline"]');
    links.forEach((el) => el.remove());
    // Also remove any element containing the watermark text
    root.querySelectorAll('div, span').forEach((el) => {
      if (el.textContent && el.textContent.includes('Built with') && el.textContent.includes('Spline')) {
        el.remove();
      }
    });
    // Remove any logo img from spline
    root.querySelectorAll('img[src*="spline"], img[alt*="Spline"]').forEach((el) => {
      el.parentElement ? el.parentElement.remove() : el.remove();
    });
  }, []);

  const handleLoad = useCallback((app) => {
    splineRef.current = app;
    // Remove watermark immediately and after short delays (it can be injected late)
    removeSplineWatermark();
    setTimeout(removeSplineWatermark, 300);
    setTimeout(removeSplineWatermark, 1000);
    setTimeout(removeSplineWatermark, 2000);
    setTimeout(() => setSceneLoaded(true), 200);
  }, [removeSplineWatermark]);

  // MutationObserver to catch any watermark elements injected after load
  React.useEffect(() => {
    const target = document.body || containerRef.current;
    if (!target) return;

    const observer = new MutationObserver(() => {
      removeSplineWatermark();
    });
    observer.observe(target, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [removeSplineWatermark]);

  return (
    <div className="avatar-scene-container" ref={containerRef}>
      {/* Loader — fades out when scene is ready */}
      <div className={`jarvis-loader ${sceneLoaded ? "hidden" : ""}`}>
        <JarvisLoader />
      </div>

      {/* 3D Scene */}
      <div
        className={`spline-canvas-wrap ${sceneLoaded ? "loaded" : "loading"}`}
      >
        <Suspense fallback={null}>
          <Spline scene={SCENE_URL} onLoad={handleLoad} />
        </Suspense>
      </div>
    </div>
  );
}
