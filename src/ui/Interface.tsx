import { SYSTEMS, STAGES } from "../config/systems";
import type { QualityChoice, QualitySettings } from "../config/quality";
import { Icon, LogoMark } from "./Icons";
import { Dialog } from "./Dialog";
export type Panel = "systems" | "about" | "technology" | null;
interface Props {
  ready: boolean;
  selected: number | null;
  stage: number;
  panel: Panel;
  quality: QualitySettings;
  choice: QualityChoice;
  reducedMotion: boolean;
  onSelect: (i: number) => void;
  onReset: () => void;
  onStage: (i: number) => void;
  onPanel: (p: Panel) => void;
  onChoice: (q: QualityChoice) => void;
  onFullscreen: () => void;
  topology: boolean;
}
export function Interface(p: Props) {
  const system = p.selected === null ? null : SYSTEMS[p.selected],
    story = STAGES[p.stage];
  return (
    <div
      className={
        "interface " +
        (p.ready ? "is-ready" : "") +
        (system ? " is-focused" : "")
      }
    >
      <header className="topbar">
        <button
          className="wordmark"
          onClick={p.onReset}
          aria-label="NEXUS — return to overview"
        >
          <LogoMark />
          <span>NEXUS</span>
        </button>
        <nav aria-label="Main navigation">
          <button
            className={p.panel === null ? "active" : ""}
            onClick={p.onReset}
          >
            Explore
          </button>
          <button
            className={p.panel === "systems" ? "active" : ""}
            onClick={() => p.onPanel("systems")}
          >
            Systems<span className="nav-count">06</span>
          </button>
          <button
            className={p.panel === "about" ? "active" : ""}
            onClick={() => p.onPanel("about")}
          >
            About
          </button>
        </nav>
        <div className="topbar-right">
          <span className="universe-status">
            <span className="live-dot" />
            LIVE UNIVERSE
          </span>
          <button
            className="icon-button fullscreen-button"
            onClick={p.onFullscreen}
            aria-label="Toggle fullscreen"
          >
            <Icon name="expand" size={18} />
          </button>
        </div>
      </header>
      <main id="main-content" className="main-content">
        <section
          className="intro-copy"
          key={system ? system.id : p.stage}
          aria-live="polite"
        >
          {system ? (
            <>
              <button className="back-link" onClick={p.onReset}>
                <span>←</span> Back to universe
              </button>
              <div className="system-kicker">
                <span style={{ color: system.color }}>
                  <Icon name={system.id} size={18} />
                </span>{" "}
                SYSTEM {String((p.selected ?? 0) + 1).padStart(2, "0")} / 06
              </div>
              <h1 className="system-heading">{system.name}</h1>
              <p className="system-description">{system.description}</p>
              <p className="system-detail">{system.detail}</p>
              <dl className="system-facts">
                {system.facts.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="system-pager">
                <button
                  onClick={() => p.onSelect(((p.selected ?? 0) + 5) % 6)}
                  aria-label="Previous system"
                >
                  ←
                </button>
                <span>{system.category}</span>
                <button
                  onClick={() => p.onSelect(((p.selected ?? 0) + 1) % 6)}
                  aria-label="Next system"
                >
                  →
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="eyebrow">
                <span className="short-rule" />
                INTERACTIVE DIGITAL UNIVERSE
              </div>
              <h1>{story.title}</h1>
              <p className="hero-description">{story.description}</p>
              <button
                className="explore-button"
                onClick={() => p.onPanel("systems")}
              >
                <span>Explore the systems</span>
                <span className="button-circle">
                  <Icon name="arrow" size={18} />
                </span>
              </button>
              <div className="intro-caption">
                <span className="tiny-orbit" />
                <span>
                  Independent systems.
                  <br />
                  Extraordinary connections.
                </span>
              </div>
            </>
          )}
        </section>

        <div className="stage-rail" aria-label="Story stages">
          {STAGES.map((s, i) => (
            <button
              key={s.label}
              className={p.stage === i && p.selected === null ? "active" : ""}
              onClick={() => p.onStage(i)}
              aria-label={s.label}
              aria-pressed={p.stage === i && p.selected === null}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              <i />
            </button>
          ))}
        </div>
        {p.topology && (
          <div className="topology-notice" role="status">
            <span className="live-dot" />
            TOPOLOGY EXPOSED <span>Returning to the universe shortly</span>
          </div>
        )}
      </main>
      <div className="bottom-interface">
        <div className="scene-toolbar">
          <span className="explore-hint">
            <Icon name="mouse" size={17} />
            {system
              ? "Drag to shift your perspective"
              : p.reducedMotion
                ? "Select a system to explore"
                : "Drag to look around"}
            <span className="hint-divider">/</span>
            <span className="scroll-hint">Scroll to discover</span>
          </span>
          <div className="toolbar-actions">
            <button onClick={p.onReset}>
              <Icon name="reset" size={15} />
              <span>Reset View</span>
            </button>
            <button onClick={() => p.onPanel("technology")}>
              <Icon name="code" size={17} />
              <span>View Technology</span>
              <Icon name="diagonal" size={13} />
            </button>
          </div>
        </div>
        <nav className="system-dock" aria-label="Choose a technology system">
          {SYSTEMS.map((s, i) => (
            <button
              key={s.id}
              className={p.selected === i ? "selected" : ""}
              onClick={() => p.onSelect(i)}
              aria-label={"Focus " + s.name}
              aria-pressed={p.selected === i}
            >
              <span className="dock-number">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="dock-icon">
                <Icon name={s.id} size={24} />
              </span>
              <span className="dock-copy">
                <strong>{s.short}</strong>
                <small>{s.category}</small>
              </span>
              <span className="dock-arrow">↗</span>
            </button>
          ))}
        </nav>
        <footer>
          <span>
            A study in connection<span className="footer-cross">+</span> Built
            with Three.js & WebGL
          </span>
          <label className="quality-control">
            <span className="quality-dot" />
            QUALITY
            <select
              value={p.choice}
              onChange={(e) => p.onChoice(e.target.value as QualityChoice)}
              aria-label="Rendering quality"
            >
              <option value="AUTO">AUTO · {p.quality.tier}</option>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
            </select>
            <Icon name="chevron" size={12} />
          </label>
        </footer>
      </div>
      {p.panel === "systems" && (
        <Dialog
          title="The systems"
          onClose={() => p.onPanel(null)}
          className="systems-dialog"
        >
          <h2>
            Six worlds.
            <br />
            One universe.
          </h2>
          <p className="panel-intro">
            Choose a system to see the connections from a different perspective.
          </p>
          <div className="system-index">
            {SYSTEMS.map((s, i) => (
              <button key={s.id} onClick={() => p.onSelect(i)}>
                <span className="index-icon" style={{ color: s.color }}>
                  <Icon name={s.id} size={28} />
                </span>
                <span>
                  <strong>{s.name}</strong>
                  <small>{s.category}</small>
                </span>
                <Icon name="diagonal" size={18} />
              </button>
            ))}
          </div>
          <p className="keyboard-note">
            Or use keys <kbd>1</kbd> – <kbd>6</kbd> to travel directly.
          </p>
        </Dialog>
      )}
      {p.panel === "about" && (
        <Dialog
          title="About NEXUS"
          onClose={() => p.onPanel(null)}
          className="about-dialog"
        >
          <LogoMark />
          <h2>
            Nothing exists
            <br />
            in isolation.
          </h2>
          <p className="panel-intro">
            NEXUS is an interactive visualization of interconnected digital
            systems. A fictional universe built to explore a real idea: the most
            interesting things happen between systems.
          </p>
          <p>
            Move through six procedural worlds, each with its own visual
            language. Follow a signal. Change your perspective. See how
            everything connects.
          </p>
          <div className="about-note">
            An independent creative engineering project.
            <br />
            Rendered live in your browser.
          </div>
          <h3>Find your way</h3>
          <dl className="shortcut-list">
            {[
              ["Drag", "Shift your perspective"],
              ["Scroll", "Move through the story"],
              ["1 – 6", "Focus a system"],
              ["← / →", "Previous / next system"],
              ["Esc / Home", "Return to the overview"],
              ["Shift + P", "Renderer performance"],
              ["Shift + core", "Reveal network topology"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>
                  <kbd>{k}</kbd>
                </dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <button
            className="text-action"
            onClick={() => p.onPanel("technology")}
          >
            Explore the technology <Icon name="arrow" size={17} />
          </button>
        </Dialog>
      )}
    </div>
  );
}
