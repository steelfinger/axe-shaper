import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, Rotate3d, X } from 'lucide-react';
import { loadProject } from '../utils/presets';
import { extractProjectFromSVG } from '../utils/svgExporter';
import { buildViewer3DPath } from '../utils/viewer3dLink';

/**
 * "Spin it in 3D": opens the real pinned viewer, loaded with the marketing
 * plan, in a full-screen layer over the landing page.
 *
 * The link is built exactly as the editor's View in 3D builds it - the plan's
 * payload through loadProject() and buildViewer3DPath() - so the landing page
 * can never hand the viewer something the editor would not. (They are
 * imported statically: App already bundles them for the editor, so a lazy
 * import here would only draw a build warning.)
 *
 * A modal is earned here: the viewer takes drags and wheel input for itself,
 * so it needs the whole screen and the page underneath must not scroll.
 */

async function buildPlanViewerPath(planUrl: string): Promise<string> {
  const response = await fetch(planUrl);
  if (!response.ok) throw new Error(`plan ${response.status}`);
  const result = loadProject(extractProjectFromSVG(await response.text()));
  if (!result.ok) throw new Error(result.message);
  return buildViewer3DPath(result.project);
}

export function SpinViewerButton({ planUrl, className }: { planUrl: string; className?: string }): React.JSX.Element {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pathRef = useRef<Promise<string> | null>(null);
  const [path, setPath] = useState<string | null>(null);
  const [state, setState] = useState<'idle' | 'loading' | 'open' | 'error'>('idle');

  const prepare = useCallback(() => {
    pathRef.current ??= buildPlanViewerPath(planUrl);
    return pathRef.current;
  }, [planUrl]);

  const open = async () => {
    setState('loading');
    try {
      const built = await prepare();
      setPath(built);
      setState('open');
      dialogRef.current?.showModal();
    } catch {
      pathRef.current = null;
      setState('error');
    }
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      // Dropping the frame stops the WebGL loop instead of leaving it running unseen.
      setPath(null);
      setState('idle');
      document.documentElement.classList.remove('viewer-layer-open');
      buttonRef.current?.focus();
    };
    dialog.addEventListener('close', onClose);
    return () => dialog.removeEventListener('close', onClose);
  }, []);

  useEffect(() => {
    if (state === 'open') document.documentElement.classList.add('viewer-layer-open');
  }, [state]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={className}
        onClick={() => { if (state !== 'loading') void open(); }}
        onPointerEnter={() => { void prepare().catch(() => { pathRef.current = null; }); }}
        aria-busy={state === 'loading'}
        aria-haspopup="dialog"
      >
        <Rotate3d size={17} aria-hidden="true" />
        {state === 'loading' ? 'Loading the 3D viewer…' : 'Spin it in 3D'}
      </button>
      {state === 'error' && (
        <p className="spin-error" role="status">
          The 3D viewer could not open this guitar here. <a href={`/app?plan=${encodeURIComponent(planUrl)}`}>Open it in the editor</a> and choose View in 3D.
        </p>
      )}
      <dialog ref={dialogRef} className="viewer-layer" aria-label="The custom S-style in the Axe Shaper 3D viewer">
        <div className="viewer-layer-bar">
          <p><strong>Custom S-style</strong><span>Drag to orbit · scroll to zoom · pick a scene, top right</span></p>
          {path && (
            <a href={path} {...{ target: '_blank', rel: 'noopener noreferrer' }}>
              <ExternalLink size={15} aria-hidden="true" /> Open in a new tab
            </a>
          )}
          <button type="button" onClick={() => dialogRef.current?.close()} aria-label="Close the 3D viewer">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {path && <iframe src={path} title="Axe Shaper 3D viewer showing the custom S-style" allow="fullscreen; clipboard-write" />}
      </dialog>
    </>
  );
}
