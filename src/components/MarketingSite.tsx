import { useEffect } from 'react';
import { PlanReveal } from './PlanReveal';
import { SpinViewerButton } from './SpinViewer';
import {
  ArrowRight,
  Box,
  Camera,
  Code2,
  Link2,
  Mail,
  PenLine,
  Printer,
  Share2,
  ShieldCheck,
} from 'lucide-react';
/**
 * A real project saved out of the editor - a custom S-style body rather than
 * one of the built-in reference blueprints, so the page shows what someone
 * makes with Axe Shaper rather than only what ships in the box.
 *
 * Two plan files, because the screen and the printer want opposite things. The
 * download is the plan at its true print weights, thin enough to cut to
 * accurately. The display copy is the same geometry with heavier strokes, so
 * it survives being scaled into the page. See scripts/build-marketing-plan.ts.
 */
const PLAN_PRINT_URL = '/marketing/custom-s-style-plan.axe.svg';
const PLAN_DISPLAY_URL = '/marketing/custom-s-style-plan-display.svg';

/**
 * Our own 3D render of the exact custom S-style project above: flame-maple
 * sunburst finish, slanted single-coils, white pickguard, three pots, blade
 * switch, and output jack in the Space scene.
 */
const HERO_RENDER_1X_URL = '/photos/hero-guitar-nebula-1000.webp';
const HERO_RENDER_2X_URL = '/photos/hero-guitar-nebula-1844.webp';
/**
 * The same project from the viewer's Front camera, cut out on transparency.
 * PlanReveal places it at measured plan millimetres (FRONT_RENDER_MM), so it
 * lines up with the plan's own outline; recapture both together.
 */
const FRONT_RENDER_URL = '/photos/s-style-front-3d.webp';
const HERO_RENDER_ALT =
  'A 3D render from Axe Shaper of a custom S-style electric guitar floating in the Space scene: '
  + 'a flame-maple sunburst body with a white pickguard, three slanted single-coil pickups, '
  + 'a tremolo bridge, three white control knobs, a five-way switch, an output jack, and a dark '
  + 'fretboard with white block inlays.';

/**
 * A real screenshot of the shipping iPad app, not a CSS mockup.
 *
 * 4:3 landscape, from a 2000x1499 iPad capture of the same custom S-style
 * the rest of the page shows. `.ipad-device` and
 * `.ipad-hero-screen` set that ratio explicitly, so a replacement from a
 * differently-shaped iPad needs those two rules revisited, not just the file
 * swapped.
 */
const IPAD_SCREENSHOT_URL = '/photos/axe-shaper-ipad-editor.webp';
const IPAD_SCREENSHOT_ALT =
  'Axe Shaper running on iPad, editing the custom S-style with pots and a jack: the body outline '
  + 'and its anchors, the pickguard, three slanted pickup routes, the neck pocket, the bridge, three '
  + 'pots, a five-way blade switch and an output jack on the canvas. A panel for the selected Fender '
  + 'Blade switch reads X 88.7 mm, Y 213.6 mm and angle -45 degrees, and the inspector lists the body '
  + 'layers beside a Guitar - 6 String instrument with a 25.5 inch standard-scale neck, 22 frets, an '
  + 'F-style tremolo and a 647.7 mm scale length.';

/**
 * A real capture of the pinned 3D viewer, not a mockup: a custom design,
 * "Custom P-Style Tilted Bass", in the Koli scene. The viewer chrome (Save
 * image, Share, the spec tag) is left in on purpose - the section is about
 * what you can do with the render, not only how it looks. See
 * public/photos/README.md for how it was made.
 */
const VIEWER_SCREENSHOT_URL = '/photos/viewer3d-p-bass-koli.webp';
const VIEWER_SCREENSHOT_ALT =
  'The Axe Shaper 3D viewer showing a custom P-style bass in a pale natural-wood finish with a cream '
  + 'pickguard, a split-coil pickup, two control knobs and a maple neck, over a Finnish lake and forest. '
  + 'Save image, Copy 3D link and Share buttons sit above it, and a tag reads Custom P-Style Tilted Bass: '
  + 'Bass - 4 strings, 34 in scale, 45 mm body, contoured edge, one pickup, one pickguard, two controls '
  + 'and one output jack.';

const GITHUB_URL = 'https://github.com/steelfinger/axe-shaper';
/**
 * No `/<country>/` segment on purpose. A localized listing URL pins every
 * visitor to one storefront; the bare `/app/id...` form lets Apple redirect
 * to the reader's own, which is the difference between a working Buy button
 * and a "not available in your country" page for most of the audience.
 */
const APP_STORE_URL = 'https://apps.apple.com/app/id6799075557';
/** Euro storefront price. Other storefronts differ, so the note says so. */
const IPAD_PRICE_NOTE = '4.99 \u20ac on the EU App Store \u00b7 one-time purchase \u00b7 no subscription, no account';

/** Every off-site link opens in a new tab so the page is never lost mid-evaluation. */
const external = { target: '_blank', rel: 'noopener noreferrer' } as const;

function Brand(): React.JSX.Element {
  return (
    <a className="marketing-brand" href="/" aria-label="Axe Shaper home">
      <img src="/brand/axe-shaper-mark.png" alt="" aria-hidden="true" width={28} height={28} />
      <span>Axe Shaper</span>
    </a>
  );
}

/**
 * Apple's own badge artwork, unmodified, per the App Store marketing
 * guidelines - the black variant, whose #a6a6a6 hairline is what keeps it
 * legible on this page's near-black sections. Sized by height so the
 * intrinsic 119.66x40 ratio is never stretched.
 */
function AppStoreBadge(): React.JSX.Element {
  return (
    <a className="app-store-badge" href={APP_STORE_URL} {...external}>
      <img
        src="/badges/download-on-the-app-store.svg"
        alt="Download Axe Shaper on the App Store"
        width={144}
        height={48}
      />
    </a>
  );
}

function Footer(): React.JSX.Element {
  return (
    <footer className="marketing-footer">
      <Brand />
      <p>Imagine electric guitars grounded in real geometry.</p>
      <nav aria-label="Footer">
        <a href="/ipad">iPad</a>
        <a href="/privacy">Privacy</a>
        <a href="/support">Support</a>
        <a href={GITHUB_URL} {...external}>GitHub</a>
      </nav>
    </footer>
  );
}

function StaticPage({ kind }: { kind: 'privacy' | 'support' }): React.JSX.Element {
  const isPrivacy = kind === 'privacy';
  return (
    <div className="marketing-page">
      <header className="marketing-nav compact">
        <Brand />
        <a className="marketing-nav-cta" href="/app">Open editor <ArrowRight size={15} /></a>
      </header>
      <main className="static-page">
        <a className="back-link" href="/">← Back to Axe Shaper</a>
        <h1>{isPrivacy ? 'Privacy' : 'Support'}</h1>
        {isPrivacy ? (
          <div className="prose">
            <p>This policy covers the Axe Shaper browser editor and Axe Shaper for iPad. Neither product requires an account.</p>
            <h2>Axe Shaper for iPad</h2>
            <p>The iPad app does not use advertising, analytics, or tracking. Your designs and guide images are processed on your device. When you save or export, files go to the location you choose in Files or iCloud Drive; they are not sent to an Axe Shaper server.</p>
            <p>If you choose to scan a paper template or instrument body, the camera is used only to create the guide image you select. The app does not collect your camera feed or photo library.</p>
            <h2>Browser editor</h2>
            <p>The browser editor keeps your working project in the browser unless you choose to download or share it. Guide images are decoded locally for use on the canvas, and saved projects are exported to your device as <code>.axe.svg</code> files.</p>
            <h2>Shared design links</h2>
            <p>Where Create link is available, it uploads the complete design you confirm, including its title and any author metadata, to Axe Shaper’s Firebase service. Reference-image pixels stay on your device. Anyone with the link can view, download, edit a copy, and forward it. Links are unlisted and are not automatically published in a gallery.</p>
            <p>Shared designs have no scheduled expiry. The separate management key lets you remove a link. Removal makes the design unavailable and deletes its project content from the active record; cached pages may remain visible for up to five minutes. Downloaded copies cannot be recalled. Hosting and database providers may retain service logs or backups under their own retention settings.</p>
            <p>This browser stores management keys and interrupted upload requests locally so you can recover a link after a connection failure. Recovery retries are limited to 24 hours. Save the recovery key before clearing browser storage. Do not send management keys to anyone you do not want to be able to remove your link.</p>
            <p>When you create or recover a link, Firebase App Check and Google reCAPTCHA Enterprise verify the request to help prevent abuse. The sharing service uses a keyed hash of the network address for short-lived rate limits; it does not attach that address to the public design. Google and Firebase process network and service information needed to operate these features. <a href="https://policies.google.com/privacy">Google’s privacy policy</a> describes their processing.</p>
            <h2>Website services and links</h2>
            <p>The website is hosted with Firebase Hosting and loads web fonts from Google Fonts. Following the GitHub, App Store, or email links leaves this site and is governed by the destination service’s privacy terms. Purchases and downloads of Axe Shaper for iPad are handled entirely by Apple; the App Store reports only aggregate sales figures, and Axe Shaper never receives your Apple Account details.</p>
            <h2>Contact</h2>
            <p>For privacy questions, email <a href="mailto:steelfinger@steelfinger.fi?subject=Axe%20Shaper%20privacy">steelfinger@steelfinger.fi</a>.</p>
            <p className="page-updated">Updated 24 October 2026</p>
          </div>
        ) : (
          <div className="prose">
            <p>Get help with Axe Shaper for iPad or the open-source browser editor. Email is the best place for questions, bug reports, and feature requests.</p>
            <div className="static-actions">
              <a className="marketing-button primary" href="mailto:steelfinger@steelfinger.fi?subject=Axe%20Shaper%20support"><Mail size={17} /> Email support</a>
              <a className="marketing-button secondary" href={`${GITHUB_URL}/issues`} {...external}><Code2 size={17} /> Web editor issues</a>
            </div>
            <h2>For iPad support</h2>
            <p>Include your iPad model, iPadOS version, Axe Shaper version, what you expected to happen, and the steps that reproduce the issue. Attach a screenshot or a sample <code>.axe.svg</code> only when it is safe to share.</p>
            <h2>Before printing</h2>
            <p>Print at 100% or Actual Size, then measure the exported 100 × 100 mm calibration square. Do not cut material until that square measures correctly.</p>
            <h2>Browser editor</h2>
            <p>For browser-editor bugs, you can also open a GitHub issue. Include your browser, the steps that led to the problem, and a sample <code>.axe.svg</code> when it is safe to share.</p>
            <p className="page-updated">Updated 24 August 2026</p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

function IpadPage(): React.JSX.Element {
  return (
    <div className="marketing-page ipad-marketing-page">
      <header className="marketing-nav">
        <Brand />
        <nav aria-label="iPad page navigation">
          <a href="#workflow">How it works</a>
          <a href="#features">Features</a>
          <a href="/support">Support</a>
          <a href="/app">Web editor</a>
        </nav>
        <a className="marketing-nav-cta" href={APP_STORE_URL} {...external}>App Store <ArrowRight size={15} /></a>
      </header>
      <main>
        <section className="ipad-hero">
          <div className="ipad-hero-copy">
            <h1>Sketch a dream guitar. Spin it in 3D.</h1>
            <p>Design solid-body electric guitars and basses on iPad with Apple Pencil or touch, live symmetry, rich finishes, and native 3D preview—grounded in exact millimetre geometry.</p>
            <div className="ipad-hero-actions">
              <a className="marketing-button primary" href={APP_STORE_URL} {...external}>Download on the App Store <ArrowRight size={17} /></a>
              <a className="marketing-button secondary" href="#features">Explore the studio <ArrowRight size={17} /></a>
            </div>
            <p className="ipad-release-note">{IPAD_PRICE_NOTE}.</p>
          </div>
          <div className="ipad-hero-device">
            <div className="ipad-hero-screen">
              <img src={IPAD_SCREENSHOT_URL} alt={IPAD_SCREENSHOT_ALT} width={1600} height={1199} />
            </div>
          </div>
        </section>

        <section className="ipad-intro" id="workflow">
          <h2>Twenty starting shapes. Endless what-ifs.</h2>
          <p>Start from 20 built-in guitar and bass templates, snap a photo or scan a napkin sketch with the iPad camera, or draw from a blank outline. Whether you are dreaming up instruments on the couch or planning a real build, every proportion stays grounded in real-world millimetres.</p>
        </section>

        <section className="ipad-features" id="features">
          <article>
            <PenLine size={22} aria-hidden="true" />
            <h2>Shape with Pencil or touch.</h2>
            <p>Pull smooth Bezier contours directly on the glass. Live symmetry keeps balanced silhouettes effortless while you experiment.</p>
          </article>
          <article>
            <Camera size={22} aria-hidden="true" />
            <h2>Trace a sketch or photo.</h2>
            <p>Import a reference photo or scan a paper drawing with the iPad camera, calibrate it between two points, and turn it into clean curves.</p>
          </article>
          <article>
            <Box size={22} aria-hidden="true" />
            <h2>See it in native 3D.</h2>
            <p>Place pickups, bridges, pickguards, controls, edge carves, and finishes—then orbit the instrument in studio or scenic environments and share a snapshot.</p>
          </article>
          <article>
            <Printer size={22} aria-hidden="true" />
            <h2>Print at 1:1 when you want to build.</h2>
            <p>Every design stays true-to-scale. Export a tiled, full-size PDF with a calibration square, or save a portable <code>.axe.svg</code> for the web studio.</p>
          </article>
        </section>

        <section className="ipad-privacy-note">
          <ShieldCheck size={28} aria-hidden="true" />
          <div>
            <h2>Your designs stay yours.</h2>
            <p>Axe Shaper for iPad has no account, analytics, or advertising. Projects and reference images stay on your device or in the Files location you choose.</p>
          </div>
          <a href="/privacy">Read the privacy policy <ArrowRight size={16} /></a>
        </section>

        <section className="closing-section">
          <h2>Start with a familiar silhouette. End with yours.</h2>
          <p>Get Axe Shaper for iPad as a one-time purchase, or try the free browser studio first.</p>
          <div className="ipad-hero-actions">
            <a className="marketing-button primary" href={APP_STORE_URL} {...external}>Download on the App Store <ArrowRight size={17} /></a>
            <a className="marketing-button secondary" href="/app">Open web editor <ArrowRight size={17} /></a>
          </div>
          <p className="ipad-release-note">{IPAD_PRICE_NOTE}.</p>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export function MarketingSite({ path }: { path: string }): React.JSX.Element {
  useEffect(() => {
    // marketing-document: this page's own smooth-scroll-to-anchor behaviour.
    // page-scrolls: the shared opt-out from the app shell's fixed-viewport
    // layout (also used by NewDesignScreen) - see the rule's own comment in
    // styles/index.css.
    document.documentElement.classList.add('marketing-document', 'page-scrolls');
    document.title = path === '/privacy'
      ? 'Privacy — Axe Shaper'
      : path === '/support'
        ? 'Support — Axe Shaper'
        : path === '/ipad'
          ? 'Axe Shaper for iPad — Design electric guitars and basses in 2D & 3D'
          : 'Axe Shaper — Imagine and design electric guitars in 2D & 3D';
    const scrollToHash = () => {
      if (!window.location.hash) return;
      requestAnimationFrame(() => document.querySelector(window.location.hash)?.scrollIntoView());
    };
    scrollToHash();
    window.addEventListener('hashchange', scrollToHash);
    return () => {
      document.documentElement.classList.remove('marketing-document', 'page-scrolls');
      window.removeEventListener('hashchange', scrollToHash);
    };
  }, [path]);

  if (path === '/privacy') return <StaticPage kind="privacy" />;
  if (path === '/support') return <StaticPage kind="support" />;
  if (path === '/ipad') return <IpadPage />;

  return (
    <div className="marketing-page marketing-home">
      <header className="marketing-nav over-stage">
        <Brand />
        <nav aria-label="Main navigation">
          <a href="#two-truths">Render to plan</a>
          <a href="#see-it-in-3d">3D viewer</a>
          <a href="#ipad">iPad</a>
          <a href={GITHUB_URL} {...external}>Open source</a>
        </nav>
        <a className="marketing-nav-cta" href="/app">Open editor <ArrowRight size={15} /></a>
      </header>

      <main>
        <section className="stage-hero" aria-labelledby="hero-title">
          <img
            className="stage-hero-render"
            src={HERO_RENDER_2X_URL}
            srcSet={`${HERO_RENDER_1X_URL} 1000w, ${HERO_RENDER_2X_URL} 1844w`}
            sizes="100vw"
            alt={HERO_RENDER_ALT}
            width={1844}
            height={1314}
            fetchPriority="high"
          />
          <div className="stage-hero-copy">
            <h1 id="hero-title">Imagine a guitar. <span>See it like it’s real.</span></h1>
            <p className="hero-lede">Shape your own solid-body guitar or bass from a blank outline or one of 20 starting silhouettes, dress it in woods, bursts and hardware, and turn it in 3D as if it already existed.</p>
            <div className="hero-actions">
              <a className="marketing-button primary" href="/app">Design in your browser <ArrowRight size={17} /></a>
              <SpinViewerButton planUrl={PLAN_PRINT_URL} className="marketing-button glass" />
            </div>
            <p className="hero-note"><ShieldCheck size={15} /> Free and open source · no account · projects stay on your device</p>
          </div>
          <p className="stage-hero-caption">
            <span>Custom S-style, flame-maple sunburst</span>
            <span className="mono"><span>647.7 mm scale</span> · <span>3 × 20° single-coils</span> · <span>3 pots</span> · <span>jack</span></span>
            <span>Rendered by Axe Shaper’s 3D viewer</span>
          </p>
        </section>

        <PlanReveal
          displayPlanUrl={PLAN_DISPLAY_URL}
          printPlanUrl={PLAN_PRINT_URL}
          renderUrl={FRONT_RENDER_URL}
          printPlanSize="40 KB .axe.svg"
        />

        <section className="viewer3d-section" id="see-it-in-3d">
          <figure className="viewer3d-shot">
            <img src={VIEWER_SCREENSHOT_URL} alt={VIEWER_SCREENSHOT_ALT} width={1600} height={1143} loading="lazy" />
          </figure>
          <div className="viewer3d-copy">
            <h2>Put it somewhere worth seeing.</h2>
            <p>One click turns any design into a finished instrument: body carves, neck, fretboard, pickups, bridge, knobs and finish, all built from the drawing.</p>
            <ul className="viewer3d-points">
              <li><Box size={17} /><span>Orbit it, check the side carve, or set it in the Studio, Canyon, Alps, Koli or Space scene.</span></li>
              <li><Share2 size={17} /><span>Save a clean image or copy a 3D link for your bandmates, a forum, or the luthier you hope will build it.</span></li>
              <li><Link2 size={17} /><span>Every design is one <code>.axe.svg</code> file: reopen it months later with every curve still editable.</span></li>
            </ul>
          </div>
        </section>

        <section className="ipad-section" id="ipad">
          <div className="ipad-device">
            <div className="ipad-screen">
              <img src={IPAD_SCREENSHOT_URL} alt={IPAD_SCREENSHOT_ALT} width={1600} height={1199} loading="lazy" />
            </div>
          </div>
          <div className="ipad-copy">
            <h2>Take it to the couch.</h2>
            <p>Axe Shaper for iPad is the same idea built for the glass: shape curves with Apple Pencil or touch, trace a photo with the camera, turn the guitar in native 3D, and print the plan at full size. No account, no subscription.</p>
            <div className="ipad-copy-actions">
              <AppStoreBadge />
              <a className="marketing-button secondary" href="/ipad">Explore Axe Shaper for iPad <ArrowRight size={17} /></a>
            </div>
            <small>{IPAD_PRICE_NOTE}.</small>
          </div>
        </section>

        <section className="closing-section">
          <h2>What does your guitar look like?</h2>
          <p>Open the editor, pick a starting shape or a blank outline, and find out.</p>
          <a className="marketing-button primary" href="/app">Open Axe Shaper <ArrowRight size={17} /></a>
        </section>
      </main>
      <Footer />
    </div>
  );
}
