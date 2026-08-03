import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
} from "react";

import { validationFixture } from "./fixture.ts";
import {
  densityValues,
  nextReplayRevision,
  normalizeDensity,
  resolveDensity,
  type Density,
  type MotionPreference,
  type Theme,
} from "./settings.ts";

const markAssets = Object.freeze({
  monoDark: new URL(
    "../../../../design-lab/assets/brand/logo/causal-aperture-mono-dark.svg",
    import.meta.url,
  ).href,
  monoLight: new URL(
    "../../../../design-lab/assets/brand/logo/causal-aperture-mono-light.svg",
    import.meta.url,
  ).href,
  twoToneDark: new URL(
    "../../../../design-lab/assets/brand/logo/causal-aperture-mark.svg",
    import.meta.url,
  ).href,
  twoToneLight: new URL(
    "../../../../design-lab/assets/candidate-r07/causal-aperture-mark-on-light.svg",
    import.meta.url,
  ).href,
});

const fontLicenseAssets = Object.freeze({
  funnel: new URL(
    "../../../../design-lab/assets/fonts/Funnel-OFL.txt",
    import.meta.url,
  ).href,
  inter: new URL(
    "../../../../design-lab/assets/fonts/Inter-OFL.txt",
    import.meta.url,
  ).href,
});

interface ThemeSpecimenProps {
  readonly compact?: boolean;
  readonly evidenceDensity: Density | undefined;
  readonly globalDensity: Density;
  readonly theme: Theme;
  readonly workspaceDensity: Density | undefined;
}

function ContextHelp(): ReactElement {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const descriptionId = useId();
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);

  const closeOnEscape = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    setPinned(false);
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <div
      className="context-help"
      data-open={open}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget)) return;
        setPinned(false);
        setOpen(false);
      }}
      onFocus={() => {
        setOpen(true);
      }}
      onKeyDown={closeOnEscape}
      onMouseEnter={() => {
        setOpen(true);
      }}
      onMouseLeave={() => {
        if (
          !pinned &&
          !wrapperRef.current?.contains(globalThis.document.activeElement)
        ) {
          setOpen(false);
        }
      }}
      ref={wrapperRef}
    >
      <button
        aria-controls={panelId}
        aria-describedby={descriptionId}
        aria-expanded={open}
        aria-label="About capability state"
        className="context-help__trigger"
        onClick={() => {
          setPinned((current) => {
            const next = !current;
            setOpen(next);
            return next;
          });
        }}
        ref={buttonRef}
        type="button"
      >
        ?
      </button>
      <span className="visually-hidden" id={descriptionId}>
        No node capability handshake has been performed.
      </span>
      <div
        className="context-help__content"
        hidden={!open}
        id={panelId}
        role="tooltip"
      >
        <p>
          Capability state is unknown because this validation fixture never
          contacts a DefraDB node.
        </p>
        <p>Observed node responses will remain distinct from local fixtures.</p>
      </div>
    </div>
  );
}

function CausalTrace(): ReactElement {
  const [replayRevision, setReplayRevision] = useState(0);
  const replaying = replayRevision > 0;

  return (
    <div
      aria-label="Illustrative causal-trace motion specimen; no data"
      className="trace-controls"
      role="group"
    >
      <button
        className="button"
        onClick={() => {
          setReplayRevision((current) => nextReplayRevision(current));
        }}
        type="button"
      >
        Replay motion specimen
      </button>
      <div
        aria-hidden="true"
        className="causal-trace"
        data-replaying={replaying}
        key={replayRevision}
      />
      <span className="visually-hidden" aria-live="polite">
        {replaying
          ? `Motion specimen replay ${String(replayRevision)} requested.`
          : "Motion specimen is ready."}
      </span>
      <span className="trace-note">No data</span>
    </div>
  );
}

function InstrumentFrame({
  compact = false,
  evidenceDensity,
  globalDensity,
  theme,
  workspaceDensity,
}: ThemeSpecimenProps) {
  const title = `${theme === "dark" ? "Dark" : "Light"} ${compact ? "360" : "wide"}`;
  const fixtureReasonId = useId();
  const resolvedWorkspaceDensity = resolveDensity({
    global: globalDensity,
    ...(workspaceDensity === undefined ? {} : { workspace: workspaceDensity }),
  });
  const resolvedEvidenceDensity = resolveDensity({
    global: globalDensity,
    ...(evidenceDensity === undefined ? {} : { pane: evidenceDensity }),
    ...(workspaceDensity === undefined ? {} : { workspace: workspaceDensity }),
  });

  return (
    <article
      className="specimen"
      data-density={globalDensity}
      data-theme={theme}
    >
      <header className="specimen__header">
        <div>
          <p className="specimen__mode">{compact ? "360 lens" : "Wide lens"}</p>
          <h3 className="specimen__title">{title} validation fixture</h3>
        </div>
        <span className="instrument__meta">
          D{String(globalDensity)} / W{String(resolvedWorkspaceDensity)} / E
          {String(resolvedEvidenceDensity)}
        </span>
      </header>
      <div className="instrument">
        <div
          className="instrument__nav"
          aria-label={`${title} illustrative navigation`}
          role="group"
        >
          <p className="instrument__meta">Fixture navigation</p>
          <ul className="instrument__nav-list">
            <li className="instrument__nav-item" aria-current="page">
              Query
            </li>
            <li className="instrument__nav-item">Objects</li>
            <li className="instrument__nav-item">History</li>
          </ul>
        </div>
        <section
          className="instrument__workspace"
          aria-label="Query fixture"
          data-density={resolvedWorkspaceDensity}
        >
          <p className="instrument__meta" id={fixtureReasonId}>
            Illustrative fixture. No node call.
          </p>
          <div className="instrument__context">
            <div className="context-value">
              <strong>Node</strong>
              <bdi>{validationFixture.node}</bdi>
            </div>
            <div className="context-value">
              <strong>Actor</strong>
              <bdi>{validationFixture.actor}</bdi>
            </div>
            <div className="context-value">
              <strong>Configured endpoint · not connected</strong>
              <bdi>{validationFixture.endpoint}</bdi>
            </div>
          </div>
          <div className="query-pane">
            <pre>
              <code>{validationFixture.query}</code>
            </pre>
          </div>
          <div className="instrument__actions">
            <button
              aria-describedby={fixtureReasonId}
              className="button button--primary"
              disabled
              type="button"
            >
              Run query
            </button>
            <CausalTrace />
            <ContextHelp />
          </div>
        </section>
        <aside
          className="instrument__evidence"
          aria-label="Evidence fixture"
          data-density={resolvedEvidenceDensity}
        >
          <p className="instrument__meta">Evidence</p>
          <ul className="evidence-list">
            {validationFixture.evidence.map((item) => (
              <li
                className="evidence-row"
                data-state={item.state}
                key={item.label}
              >
                <p className="evidence-row__label">{item.label}</p>
                <div className="evidence-row__state">
                  <span className="evidence-row__mark" aria-hidden="true">
                    {item.state === "known" ? "K" : "?"}
                  </span>
                  <span>{item.state === "known" ? "Known" : "Unknown"}</span>
                </div>
                <p className="evidence-row__detail">{item.detail}</p>
              </li>
            ))}
          </ul>
          <p className="instrument__meta series-heading">
            Color-token sample · no data
          </p>
          <ul className="series-list" aria-label="Ordered color-token samples">
            {[1, 2, 3, 4, 5].map((series) => (
              <li key={series}>
                <span
                  aria-hidden="true"
                  className={`series-swatch series-swatch--${String(series)}`}
                />
                Series {series}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </article>
  );
}

function ForcedColorMark({ size }: { readonly size: number }): ReactElement {
  return (
    <svg
      aria-hidden="true"
      className="mark-check__forced-color"
      height={size}
      viewBox="0 0 64 64"
      width={size}
    >
      <path d="M25 10H13v44h12" />
      <path d="M39 10l13 8v28l-13 8" />
      <path d="M24 32h16" />
    </svg>
  );
}

function MarkSurface({ theme }: { readonly theme: Theme }): ReactElement {
  const dark = theme === "dark";
  const monoAsset = dark ? markAssets.monoLight : markAssets.monoDark;
  const twoToneAsset = dark ? markAssets.twoToneDark : markAssets.twoToneLight;

  return (
    <article className="mark-surface" data-brand-surface={theme}>
      <h3 className="mark-surface__title">
        {dark ? "Dark" : "Light"} brand surface
      </h3>
      <div className="mark-checks">
        <div
          aria-label="Causal Aperture monochrome mark at 16 pixels"
          className="mark-check"
          role="group"
        >
          <img alt="" height="16" src={monoAsset} width="16" />
          <ForcedColorMark size={16} />
          <span className="mark-check__label">16px mono</span>
        </div>
        <div
          aria-label="Causal Aperture two-tone mark at 24 pixels"
          className="mark-check mark-check--center"
          role="group"
        >
          <img alt="" height="24" src={twoToneAsset} width="24" />
          <ForcedColorMark size={24} />
          <span className="mark-check__label">24px two-tone</span>
        </div>
        <div
          aria-label="Causal Aperture monochrome mark"
          className="mark-check mark-check--end"
          role="group"
        >
          <img alt="" height="32" src={monoAsset} width="32" />
          <ForcedColorMark size={32} />
          <span className="mark-check__label">One color</span>
        </div>
      </div>
    </article>
  );
}

const statusSpecimens = Object.freeze([
  Object.freeze(["success", "OK", "Known / healthy"]),
  Object.freeze(["in-progress", "…", "In progress"]),
  Object.freeze(["attention", "!", "Attention"]),
  Object.freeze(["unknown", "?", "Unknown"]),
  Object.freeze(["unauthorized", "LOCK", "Not authorized"]),
  Object.freeze(["unsupported", "NO", "Unsupported"]),
  Object.freeze(["disabled", "OFF", "Disabled"]),
  Object.freeze(["not-applicable", "N/A", "Not applicable"]),
  Object.freeze(["danger", "X", "Error / danger"]),
]);

function StatusSpectrum({ theme }: { readonly theme: Theme }): ReactElement {
  return (
    <article
      aria-label={`${theme === "dark" ? "Dark" : "Light"} semantic status specimen`}
      className="status-spectrum"
      data-theme={theme}
    >
      <h3>{theme === "dark" ? "Dark" : "Light"} status parity</h3>
      <ul className="status-spectrum__list">
        {statusSpecimens.map(([status, marker, label]) => (
          <li data-status={status} key={status}>
            <span aria-hidden="true">{marker}</span>
            <strong>{label}</strong>
          </li>
        ))}
      </ul>
    </article>
  );
}

export function ComponentWorkbench(): ReactElement {
  const [globalDensity, setGlobalDensity] = useState<Density>(7);
  const [workspaceDensity, setWorkspaceDensity] = useState<
    Density | undefined
  >();
  const [evidenceDensity, setEvidenceDensity] = useState<Density | undefined>();
  const [motionPreference, setMotionPreference] =
    useState<MotionPreference>("purposeful");

  const setOptionalDensity = (
    value: string,
    setter: (density: Density | undefined) => void,
  ): void => {
    setter(value === "inherit" ? undefined : normalizeDensity(Number(value)));
  };

  return (
    <div
      className="workbench"
      data-density={globalDensity}
      data-motion={motionPreference}
      data-theme="dark"
    >
      <header className="workbench__header">
        <div>
          <p className="workbench__kicker">R01 validation implementation</p>
          <h1>Polar Aurora instrument foundation</h1>
          <p className="workbench__summary">
            One fixture, two first-class themes, and a compact lens. Values are
            illustrative and no request is sent.
          </p>
        </div>
        <aside className="candidate-label">
          Candidate only. Not production approved. No DefraDB node is connected.
          Funnel/Inter use audited local R01 subsets; production WOFF2 and mono
          remain open.
        </aside>
      </header>
      <main className="workbench__main">
        <section
          aria-labelledby="validation-controls-title"
          className="validation-controls"
        >
          <div>
            <p className="workbench__kicker">Live contract controls</p>
            <h2 id="validation-controls-title">
              Density and motion inheritance
            </h2>
          </div>
          <label>
            <span>Global density</span>
            <select
              onChange={(event) => {
                setGlobalDensity(normalizeDensity(Number(event.target.value)));
              }}
              value={globalDensity}
            >
              {densityValues.map((density) => (
                <option key={density} value={density}>
                  {density}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Query workspace</span>
            <select
              onChange={(event) => {
                setOptionalDensity(event.target.value, setWorkspaceDensity);
              }}
              value={workspaceDensity ?? "inherit"}
            >
              <option value="inherit">Inherit global</option>
              {densityValues.map((density) => (
                <option key={density} value={density}>
                  Override {density}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Evidence pane</span>
            <select
              onChange={(event) => {
                setOptionalDensity(event.target.value, setEvidenceDensity);
              }}
              value={evidenceDensity ?? "inherit"}
            >
              <option value="inherit">Inherit workspace</option>
              {densityValues.map((density) => (
                <option key={density} value={density}>
                  Override {density}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Motion preference</span>
            <select
              aria-describedby="motion-preference-note"
              onChange={(event) => {
                setMotionPreference(
                  event.target.value === "reduced" ? "reduced" : "purposeful",
                );
              }}
              value={motionPreference}
            >
              <option value="purposeful">Purposeful · 5/10</option>
              <option value="reduced">Reduced · static</option>
            </select>
            <small className="control-note" id="motion-preference-note">
              System reduced-motion settings always win.
            </small>
          </label>
        </section>
        <section
          aria-labelledby="status-matrix-title"
          className="status-matrix"
        >
          <header className="status-matrix__header">
            <p className="workbench__kicker">Semantic state namespace</p>
            <h2 id="status-matrix-title">Labels and markers accompany color</h2>
            <p>
              Both themes expose the complete core state set without relying on
              color alone.
            </p>
          </header>
          <div className="status-matrix__themes">
            <StatusSpectrum theme="dark" />
            <StatusSpectrum theme="light" />
          </div>
        </section>
        <section className="comparison-group" aria-labelledby="wide-title">
          <header className="comparison-group__header">
            <h2 id="wide-title">Wide theme parity</h2>
            <p>
              The information architecture stays fixed while surface luminance,
              action contrast, and evidence color adapt.
            </p>
          </header>
          <div className="comparison-grid">
            <InstrumentFrame
              evidenceDensity={evidenceDensity}
              globalDensity={globalDensity}
              theme="dark"
              workspaceDensity={workspaceDensity}
            />
            <InstrumentFrame
              evidenceDensity={evidenceDensity}
              globalDensity={globalDensity}
              theme="light"
              workspaceDensity={workspaceDensity}
            />
          </div>
        </section>
        <section className="comparison-group" aria-labelledby="compact-title">
          <header className="comparison-group__header">
            <h2 id="compact-title">Compact theme parity</h2>
            <p>
              The 360 lens preserves query context, actions, and exact evidence
              instead of hiding capabilities.
            </p>
          </header>
          <div className="comparison-grid comparison-grid--compact">
            <InstrumentFrame
              compact
              evidenceDensity={evidenceDensity}
              globalDensity={globalDensity}
              theme="dark"
              workspaceDensity={workspaceDensity}
            />
            <InstrumentFrame
              compact
              evidenceDensity={evidenceDensity}
              globalDensity={globalDensity}
              theme="light"
              workspaceDensity={workspaceDensity}
            />
          </div>
        </section>
        <section className="mark-matrix" aria-labelledby="mark-title">
          <h2 id="mark-title">Causal Aperture legibility matrix</h2>
          <div className="mark-grid">
            <MarkSurface theme="dark" />
            <MarkSurface theme="light" />
          </div>
        </section>
        <footer className="workbench__legal">
          <span>Candidate font licenses:</span>
          <a href={fontLicenseAssets.funnel}>Funnel Display OFL 1.1</a>
          <a href={fontLicenseAssets.inter}>Inter OFL 1.1</a>
        </footer>
      </main>
    </div>
  );
}
