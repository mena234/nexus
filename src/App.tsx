import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas } from "@react-three/fiber";
import { ACESFilmicToneMapping } from "three";
import { Interface } from "./ui/Interface";
import type { Panel } from "./ui/Interface";
import { PerformanceOverlay } from "./ui/PerformanceOverlay";
import { SceneErrorBoundary } from "./components/SceneErrorBoundary";
import { createRuntime, safeRead, safeWrite } from "./utils/runtime";
import { estimateTier, qualitySettings } from "./config/quality";
import type { QualityChoice, QualityTier } from "./config/quality";
import { useMedia, usePageVisible } from "./hooks/useEnvironment";
import { LogoMark } from "./ui/Icons";
const Universe = lazy(() => import("./scenes/Universe"));
const TechnicalPanel = lazy(() => import("./ui/TechnicalPanel"));
const DebugPanel = import.meta.env.DEV
  ? lazy(() => import("./ui/DebugPanel"))
  : null;
export default function App() {
  const compact = useMedia(
      "(max-width: 767px), (max-width: 1024px) and (orientation: portrait)",
    ),
    coarsePointer = useMedia("(pointer: coarse)"),
    mobile = compact || coarsePointer,
    reducedMotion = useMedia("(prefers-reduced-motion: reduce)"),
    visible = usePageVisible();
  const [runtime] = useState(createRuntime);
  const [choice, setChoice] = useState<QualityChoice>(() => {
    const stored = safeRead("nexus-quality");
    return ["HIGH", "MEDIUM", "LOW", "AUTO"].includes(stored ?? "")
      ? (stored as QualityChoice)
      : "AUTO";
  });
  const [autoTier, setAutoTier] = useState<QualityTier>(() =>
    estimateTier(mobile),
  );
  const quality = useMemo(
    () => qualitySettings(choice === "AUTO" ? autoTier : choice, mobile),
    [choice, autoTier, mobile],
  );
  const [selected, setSelected] = useState<number | null>(null),
    [stage, setStage] = useState(0),
    [panel, setPanel] = useState<Panel>(null);
  const [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false),
    [performance, setPerformance] = useState(false),
    [debug, setDebug] = useState(false),
    [topology, setTopology] = useState(false);
  const [skipIntro] = useState(() => {
    try {
      return sessionStorage.getItem("nexus-visited") === "1";
    } catch {
      return false;
    }
  });
  const [skipRequested, setSkipRequested] = useState(false);
  const app = useRef<HTMLDivElement>(null),
    topologyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onReady = useCallback(() => {
    setReady(true);
    try {
      sessionStorage.setItem("nexus-visited", "1");
    } catch {
      /* storage is optional */
    }
  }, []);
  const onError = useCallback(() => {
    setFailed(true);
    setReady(true);
  }, []);
  const reset = useCallback(() => {
    setSelected(null);
    setStage(0);
    setPanel(null);
    runtime.drag.set(0, 0);
    runtime.zoom = 0;
    setSkipRequested(true);
  }, [runtime]);
  const select = useCallback(
    (i: number) => {
      setSelected(i);
      setPanel(null);
      runtime.drag.set(0, 0);
      setSkipRequested(true);
    },
    [runtime],
  );
  const selectStage = useCallback(
    (i: number) => {
      setStage(i);
      setSelected(null);
      setPanel(null);
      runtime.drag.set(0, 0);
      setSkipRequested(true);
    },
    [runtime],
  );
  const setQuality = useCallback(
    (q: QualityChoice) => {
      setChoice(q);
      safeWrite("nexus-quality", q);
      if (q === "AUTO") setAutoTier(estimateTier(mobile));
    },
    [mobile],
  );
  const onSlow = useCallback(() => {
    if (choice === "AUTO")
      setAutoTier((t) => (t === "HIGH" ? "MEDIUM" : "LOW"));
  }, [choice]);
  const onTopology = useCallback(() => {
    runtime.topologyUntil = runtime.time + (reducedMotion ? 0.28 : 8);
    setTopology(true);
    if (topologyTimer.current) clearTimeout(topologyTimer.current);
    topologyTimer.current = setTimeout(() => setTopology(false), 8000);
  }, [runtime, reducedMotion]);
  useEffect(
    () => () => {
      if (topologyTimer.current) clearTimeout(topologyTimer.current);
    },
    [],
  );
  useEffect(() => {
    if (ready) return;
    const timeout = setTimeout(onError, 18000);
    return () => clearTimeout(timeout);
  }, [ready, onError]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.matches("input,select,textarea,[contenteditable]")) return;
      if (e.key.toLowerCase() === "p" && e.shiftKey) {
        e.preventDefault();
        setPerformance((v) => !v);
        return;
      }
      if (
        import.meta.env.DEV &&
        e.key.toLowerCase() === "d" &&
        e.shiftKey &&
        e.ctrlKey
      ) {
        e.preventDefault();
        setDebug((v) => !v);
        return;
      }
      if (panel) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[1-6]$/.test(e.key)) {
        e.preventDefault();
        select(Number(e.key) - 1);
      }
      if (e.key === "Escape" || e.key === "Home") {
        e.preventDefault();
        reset();
      }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        select(
          ((selected ?? (e.key === "ArrowRight" ? -1 : 0)) +
            (e.key === "ArrowRight" ? 1 : 5)) %
            6,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel, selected, reset, select]);
  useEffect(() => {
    let accumulated = 0,
      lastChange = 0;
    const wheel = (e: WheelEvent) => {
      if (
        e.ctrlKey ||
        panel ||
        (e.target as HTMLElement).closest("aside,dialog,select")
      )
        return;
      e.preventDefault();
      if (selected !== null) {
        runtime.zoom = Math.max(
          -2,
          Math.min(4, runtime.zoom + e.deltaY * 0.004),
        );
        return;
      }
      accumulated += e.deltaY;
      if (Math.abs(accumulated) > 85 && performanceNow() - lastChange > 900) {
        const direction = Math.sign(accumulated);
        setStage((s) => Math.max(0, Math.min(2, s + direction)));
        setSkipRequested(true);
        lastChange = performanceNow();
        accumulated = 0;
      }
    };
    const el = app.current;
    el?.addEventListener("wheel", wheel, { passive: false });
    return () => el?.removeEventListener("wheel", wheel);
  }, [panel, selected, runtime]);
  const fullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else app.current?.requestFullscreen?.().catch(() => {});
  }, []);
  return (
    <div className="nexus-app" ref={app}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="canvas-shell">
        {!failed && (
          <SceneErrorBoundary onError={onError} fallback={null}>
            <Canvas
              camera={{
                position: [
                  mobile ? 0 : -3.6,
                  mobile ? 1.8 : 0.15,
                  skipIntro || reducedMotion ? (mobile ? 29 : 24) : 5.5,
                ],
                fov: 38,
                near: 0.1,
                far: 180,
              }}
              dpr={[1, quality.dpr]}
              frameloop={visible ? "always" : "never"}
              gl={{
                antialias: false,
                alpha: false,
                powerPreference: mobile ? "low-power" : "high-performance",
                toneMapping: ACESFilmicToneMapping,
                toneMappingExposure: 1.15,
              }}
              fallback={<span>WebGL 2 is unavailable.</span>}
            >
              <Suspense fallback={null}>
                <Universe
                  runtime={runtime}
                  quality={quality}
                  selected={selected}
                  stage={stage}
                  reducedMotion={reducedMotion}
                  skipIntro={skipIntro || skipRequested}
                  onReady={onReady}
                  onSelect={select}
                  onReset={reset}
                  onTopology={onTopology}
                  onSlow={onSlow}
                  onError={onError}
                />
              </Suspense>
            </Canvas>
          </SceneErrorBoundary>
        )}
      </div>
      <div className="scene-vignette" />
      {failed && (
        <div className="webgl-fallback">
          <LogoMark />
          <h2>
            A universe worth
            <br />
            coming back to.
          </h2>
          <p>
            The 3D renderer could not start. Try a browser with WebGL 2 and
            hardware acceleration enabled.
          </p>
          <button onClick={() => location.reload()}>Try again ↗</button>
          <small>You can still browse all six systems below.</small>
        </div>
      )}
      <Interface
        ready={ready}
        selected={selected}
        stage={stage}
        panel={panel}
        quality={quality}
        choice={choice}
        reducedMotion={reducedMotion}
        onSelect={select}
        onReset={reset}
        onStage={selectStage}
        onPanel={setPanel}
        onChoice={setQuality}
        onFullscreen={fullscreen}
        topology={topology}
      />
      {!ready && (
        <div
          className="loading-screen"
          role="status"
          aria-label="Initializing the NEXUS universe"
        >
          <div className="loading-orbit">
            <LogoMark />
          </div>
          <span className="loading-wordmark">NEXUS</span>
          <p>Bringing the universe into focus</p>
          <div className="loading-track">
            <span />
          </div>
          <button
            onClick={() => {
              setSkipRequested(true);
            }}
          >
            Skip introduction <span>↗</span>
          </button>
        </div>
      )}
      {ready && !skipIntro && !skipRequested && !reducedMotion && (
        <IntroSkip onSkip={() => setSkipRequested(true)} />
      )}
      {panel === "technology" && (
        <Suspense
          fallback={
            <div className="panel-loading" role="status">
              Opening technical details…
            </div>
          }
        >
          <TechnicalPanel
            runtime={runtime}
            quality={quality}
            choice={choice}
            onChoice={setQuality}
            onClose={() => setPanel(null)}
          />
        </Suspense>
      )}
      {performance && <PerformanceOverlay runtime={runtime} />}
      {debug && DebugPanel && (
        <Suspense fallback={null}>
          <DebugPanel
            runtime={runtime}
            choice={choice}
            onChoice={setQuality}
            onClose={() => setDebug(false)}
          />
        </Suspense>
      )}
      <div className="sr-only" role="status">
        {selected === null
          ? "Universe overview"
          : "Viewing system " + (selected + 1)}
      </div>
    </div>
  );
}
function performanceNow() {
  return window.performance.now();
}
function IntroSkip({ onSkip }: { onSkip: () => void }) {
  const [active, setActive] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setActive(false), 2700);
    return () => clearTimeout(id);
  }, []);
  return active ? (
    <button className="intro-skip" onClick={onSkip}>
      Skip intro ↗
    </button>
  ) : null;
}
