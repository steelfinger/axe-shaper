import { useEffect, useRef, useState } from 'react';
import { Download, PenLine } from 'lucide-react';
import {
  CALLOUT_COLUMN_MM,
  FRONT_RENDER_MM,
  revealState,
  VIEWBOX_BODY,
  VIEWBOX_BODY_NARROW,
  window01,
  type RevealState,
} from '../utils/planReveal';

/**
 * "Same guitar, two truths": a pinned stage where the 3D render of the
 * marketing S-style turns into its own true-scale plan as the page scrolls.
 *
 * The drawing is the real display plan, parsed and inlined so each line can
 * draw itself - not a redrawn illustration. Only its geometry group comes
 * across; its title band, calibration box and labels stay in the file, and
 * its <style> is dropped so its global class names cannot leak into the page.
 * The render sits under it at measured plan coordinates (FRONT_RENDER_MM), so
 * outline and render line up because they are the same object.
 */

interface Callout {
  id: string;
  /** Anchor point in plan millimetres; the label sits level with it in the callout column. */
  at: readonly [number, number];
  value: string;
  label: string;
  truth?: boolean;
}

/** Every number here is read off the plan file itself, not rounded for effect. */
const CALLOUTS: readonly Callout[] = [
  { id: 'joint', at: [28.8, 52], value: '57.8 × 76.2 mm', label: 'neck joint' },
  { id: 'pickups', at: [36, 113], value: '3 × 20°', label: 'slanted single-coil routes' },
  { id: 'saddle', at: [43, 259], value: '259.0 mm', label: 'saddle line, from the neck joint · 647.7 mm scale + 2.0 mm treble compensation', truth: true },
  { id: 'body', at: [168, 380], value: '336 × 470 mm', label: 'body outline' },
];

const STEPS = [
  {
    title: 'Every guitar here starts as a curve.',
    body: 'This one is a design made in Axe Shaper and rendered by its own 3D viewer. Keep scrolling and it turns back into what it is made of.',
  },
  {
    title: 'Underneath, it is a drawing.',
    body: 'The same file holds the body outline, the pickup routes, the pickguard and every control, all in real millimetres.',
  },
  {
    title: 'Measured, so it would play in tune.',
    body: 'Scale length decides where the saddle lands, and the bridge follows. That is why a guitar you invent here looks like one somebody could build.',
  },
] as const;

/** Lines that are dashed in the drawing fade in instead of drawing on. */
const DASHED = ['edge-inset', 'back-route', 'center-axis', 'control-body', 'calibration-box'];
/** Draw order: the outline first, the detail after it, as a person would draw it. */
const DRAW_ORDER: Record<string, number> = {
  'body-line': 0,
  pickguard: 0.22,
  'neck-pocket': 0.3,
  'pickup-rout': 0.4,
  'pickup-cover': 0.5,
  'front-route': 0.45,
  'bridge-rout': 0.55,
  'control-outline': 0.6,
  'control-slot': 0.65,
  'control-lever': 0.68,
  'control-cap': 0.7,
};

interface PlanRevealProps {
  displayPlanUrl: string;
  printPlanUrl: string;
  renderUrl: string;
  printPlanSize: string;
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function PlanReveal({ displayPlanUrl, printPlanUrl, renderUrl, printPlanSize }: PlanRevealProps): React.JSX.Element {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const planRef = useRef<SVGGElement>(null);
  const renderRef = useRef<SVGImageElement>(null);
  const calloutRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [reduced] = useState(prefersReducedMotion);
  const [planReady, setPlanReady] = useState(false);

  // Inline the display plan's geometry group.
  useEffect(() => {
    const abort = new AbortController();
    fetch(displayPlanUrl, { signal: abort.signal })
      .then((response) => (response.ok ? response.text() : Promise.reject(new Error(String(response.status)))))
      .then((text) => {
        const group = planRef.current;
        if (!group) return;
        const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
        const geometry = doc.querySelector('svg > g');
        if (!geometry) return;
        geometry.querySelectorAll('text, style, script').forEach((node) => node.remove());
        geometry.querySelectorAll<SVGElement>('path, rect, circle, line, polygon, polyline, ellipse').forEach((shape) => {
          const cls = shape.getAttribute('class') ?? '';
          // The two center-axis guides with a colour are the scale line; keep it apart from the plain axes.
          const isScale = cls.includes('center-axis') && shape.getAttribute('stroke') === '#007bff';
          const key = isScale ? 'scale-line' : cls.split(' ')[0] || 'hardware';
          shape.setAttribute('data-part', key);
          for (const attr of ['stroke', 'fill', 'fill-opacity', 'style']) shape.removeAttribute(attr);
          if (!DASHED.includes(key) && key !== 'scale-line') shape.setAttribute('pathLength', '1');
        });
        group.replaceChildren(document.importNode(geometry, true));
        setPlanReady(true);
      })
      .catch(() => { /* the render alone still tells the story */ });
    return () => abort.abort();
  }, [displayPlanUrl]);

  useEffect(() => {
    const section = sectionRef.current;
    const svg = svgRef.current;
    const stage = stageRef.current;
    if (!section || !svg || !stage) return;
    let frame = 0;
    let lastStep = -1;

    const apply = (state: RevealState) => {
      svg.setAttribute('viewBox', state.viewBox.join(' '));
      renderRef.current?.setAttribute('opacity', state.renderOpacity.toFixed(3));
      planRef.current?.querySelectorAll<SVGElement>('[data-part]').forEach((shape) => {
        const part = shape.dataset.part ?? '';
        if (DASHED.includes(part) || part === 'scale-line') {
          const start = part === 'scale-line' ? 0.75 : 0.35;
          shape.style.opacity = window01(state.draw, start, Math.min(1, start + 0.25)).toFixed(3);
        } else {
          const start = DRAW_ORDER[part] ?? 0.6;
          const t = window01(state.draw, start, Math.min(1, start + 0.38));
          shape.style.strokeDashoffset = (1 - t).toFixed(4);
          shape.style.opacity = t > 0 ? '1' : '0';
        }
      });
      const stageBox = stage.getBoundingClientRect();
      const matrix = svg.getScreenCTM();
      if (matrix) {
        for (const callout of CALLOUTS) {
          const el = calloutRefs.current[callout.id];
          if (!el) continue;
          const point = new DOMPoint(callout.at[0], callout.at[1]).matrixTransform(matrix);
          const column = new DOMPoint(CALLOUT_COLUMN_MM, callout.at[1]).matrixTransform(matrix);
          el.style.left = `${point.x - stageBox.left}px`;
          el.style.top = `${point.y - stageBox.top}px`;
          el.style.setProperty('--lead', `${Math.max(16, column.x - point.x)}px`);
          el.style.opacity = state.callouts.toFixed(3);
        }
      }
      section.style.setProperty('--callouts', state.callouts.toFixed(3));
      section.classList.toggle('is-measured', state.step === 2);
      if (state.step !== lastStep) {
        lastStep = state.step;
        setStep(state.step);
      }
    };

    const update = () => {
      frame = 0;
      // A stage too narrow for the callout column frames the body alone and drops the callouts.
      const narrow = stage.clientWidth < 540;
      section.classList.toggle('is-narrow', narrow);
      const body = narrow ? VIEWBOX_BODY_NARROW : VIEWBOX_BODY;
      if (reduced) {
        apply({ ...revealState(1, body), viewBox: body });
        return;
      }
      const box = section.getBoundingClientRect();
      const travel = box.height - window.innerHeight;
      apply(revealState(travel > 0 ? -box.top / travel : 1, body));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [reduced, planReady]);

  return (
    <section
      ref={sectionRef}
      className={`plan-reveal${reduced ? ' is-static' : ''}`}
      id="two-truths"
      aria-labelledby="plan-reveal-title"
    >
      <div className="plan-reveal-pin">
        <div className="plan-reveal-copy">
          <h2 id="plan-reveal-title" className="visually-hidden">The same guitar as a 3D render and as a true-scale plan</h2>
          <ol className="plan-reveal-steps">
            {STEPS.map((item, index) => (
              <li key={item.title} className={index === step ? 'is-current' : undefined} aria-current={index === step ? 'step' : undefined}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                {/* On a stage too narrow for the callout column, the same figures take this caption's paragraph's place. */}
                {index === 2 && (
                  <dl className="plan-figures" aria-hidden="true">
                    {CALLOUTS.map((callout) => (
                      <div key={callout.id} className={callout.truth ? 'truth' : undefined}>
                        <dt>{callout.label}</dt>
                        <dd>{callout.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </li>
            ))}
          </ol>
          <div className="plan-reveal-actions">
            <a className="marketing-button secondary" href={printPlanUrl} download="axe-shaper-custom-s-style.axe.svg">
              <Download size={17} /> Download the 1:1 plan <small>{printPlanSize}</small>
            </a>
            <a className="marketing-button ghost" href={`/app?plan=${encodeURIComponent(printPlanUrl)}`}>
              <PenLine size={17} /> Edit this guitar
            </a>
          </div>
        </div>

        <div className="plan-reveal-stage" ref={stageRef}>
          <svg
            ref={svgRef}
            className="plan-reveal-svg"
            viewBox={(reduced ? VIEWBOX_BODY : revealState(0).viewBox).join(' ')}
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label="A 3D render of the custom S-style guitar from the front, which turns into its own true-scale plan: a 336 by 470 mm body outline, the pickguard, a 57.8 by 76.2 mm neck joint, three single-coil routes slanted 20 degrees, the bridge rout, the saddle line 259.0 mm from the neck joint for a 647.7 mm scale with 2.0 mm treble compensation, and the controls."
          >
            <image
              ref={renderRef}
              href={renderUrl}
              x={FRONT_RENDER_MM.x}
              y={FRONT_RENDER_MM.y}
              width={FRONT_RENDER_MM.width}
              height={FRONT_RENDER_MM.height}
              preserveAspectRatio="none"
            />
            <g ref={planRef} className="plan-reveal-lines" />
          </svg>
          {CALLOUTS.map((callout) => (
            <div
              key={callout.id}
              ref={(el) => { calloutRefs.current[callout.id] = el; }}
              className={`plan-callout${callout.truth ? ' truth' : ''}`}
              aria-hidden="true"
            >
              <strong>{callout.value}</strong>
              <span>{callout.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
