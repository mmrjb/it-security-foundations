import { diagram, position, walkthroughs } from './walkthroughs.mjs';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const dwell = 4500;

function mount(figure: HTMLElement) {
  const name = figure.dataset.walkthrough as keyof typeof walkthroughs;
  const scene = walkthroughs[name];
  const stage = figure.querySelector<HTMLElement>('.walk-stage')!;
  const caption = figure.querySelector<HTMLElement>('.walk-caption')!;
  const player = figure.querySelector<HTMLElement>('.walk-player')!;
  const prev = player.querySelector<HTMLButtonElement>('.walk-prev')!;
  const play = player.querySelector<HTMLButtonElement>('.walk-play')!;
  const next = player.querySelector<HTMLButtonElement>('.walk-next')!;
  const description = stage.querySelector('img')?.alt;
  const last = scene.steps.length - 1;
  let index = 0;
  let elapsed = 0;
  let running = !reduced.matches;
  let inView = false;
  let frame: number | undefined;
  let previousTime = 0;
  let marker: SVGGElement | null;
  let route: number[][] | undefined;

  function draw() {
    // All SVG markup comes from the fixed drawing routines, never the Markdown.
    stage.innerHTML = diagram(scene, index, 0);
    marker = stage.querySelector('[data-packet]');
    route = 'paths' in scene ? (scene.paths as Record<number, number[][]>)[index] : undefined;
    const [title, detail] = scene.steps[index];
    stage.setAttribute('aria-label', 'Step '+(index+1)+' of '+scene.steps.length+'. '+title+'. '+detail);
    caption.textContent = detail;
    stage.style.setProperty('--elapsed', '0');
    prev.disabled = index === 0;
    next.disabled = index === last;
  }

  function tick(now: number) {
    elapsed += Math.max(0, now - previousTime);
    previousTime = now;
    if (!reduced.matches) stage.style.setProperty('--elapsed', String(Math.min(1, elapsed/dwell)));
    if (elapsed >= dwell) {
      if (index === last) {
        running = false;
        synchronize();
        return;
      }
      index++;
      elapsed = 0;
      draw();
    }
    if (route && marker && !reduced.matches) {
      const t = Math.max(0, Math.min(1, (elapsed-500)/3000));
      const [x,y] = position(route,t);
      marker.setAttribute('transform','translate('+x+' '+y+')');
    }
    frame = requestAnimationFrame(tick);
  }

  function synchronize() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    if (running && inView && !document.hidden) {
      previousTime = performance.now();
      frame = requestAnimationFrame(tick);
    }
    play.textContent = running ? 'Pause' : index === last && elapsed >= dwell ? 'Replay' : 'Play';
  }

  function show(nextIndex: number) {
    index = nextIndex;
    elapsed = 0;
    running = false;
    draw();
    synchronize();
  }

  prev.addEventListener('click', () => show(index-1));
  next.addEventListener('click', () => show(index+1));
  play.addEventListener('click', () => {
    if (elapsed >= dwell && index === last) show(0);
    running = !running;
    synchronize();
  });
  document.addEventListener('visibilitychange', synchronize);
  reduced.addEventListener('change', () => {
    if (reduced.matches) show(index);
  });
  const visibility = new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .5;
    synchronize();
  }, { threshold: .5 });
  if (description) figure.setAttribute('aria-label', description);
  stage.setAttribute('role','img');
  stage.setAttribute('aria-live','polite');
  player.hidden = caption.hidden = false;
  draw();
  synchronize();
  visibility.observe(stage);
}

document.querySelectorAll<HTMLElement>('[data-walkthrough]').forEach(mount);
