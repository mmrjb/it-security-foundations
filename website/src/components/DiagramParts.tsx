import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { Maximize, Minimize } from 'lucide-react';

export interface Playback {
  track: string;
  playing: boolean;
  duration: number;
  expanded: boolean;
  onExpand: () => void;
  onComplete: () => void;
}

// Remount just the moving packet when stepping. The canvas keeps its measured size.
export function Packet({ playing, duration, onComplete, active, reply }:
  Pick<Playback, 'playing' | 'duration' | 'onComplete'> & {active: string; reply: boolean}) {
  const progress = useMotionValue(0);
  const reduce = useReducedMotion();
  const onDone = useRef(onComplete);
  onDone.current = onComplete;
  useEffect(() => {
    if (!playing) return;
    const animation = animate(progress, 1, {
      duration: (1 - progress.get()) * duration / 1000,
      ease: 'linear',
      onComplete: () => onDone.current(),
    });
    return () => animation.stop();
  }, [playing, duration, progress]);
  const offsetDistance = useTransform(progress, value => {
    const location = reduce || value === 0 || value === 1 ? .5 : .12 + value * .76;
    return ((reply ? 1 - location : location) * 100)+'%';
  });
  const reverseDirection = reply ? -1 : 1;
  if (!active) return null; // A timeout advances the clock without sending a packet.
  return <motion.g className="in-flight" style={{offsetPath:'path("'+active+'")', offsetDistance, offsetRotate:'auto'}}>
    <circle r="13" fill="currentColor" opacity=".14"/>
    <circle r="7" fill="currentColor"/>
    <path d="M-1.6-3 1.6 0-1.6 3" transform={'scale('+reverseDirection+' 1)'} stroke="var(--accent-text)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
  </motion.g>;
}

export function useCanvas() {
  const panel = useRef<HTMLDivElement>(null);
  const [canvas, setCanvas] = useState({ w: 1180, h: 342 });
  useLayoutEffect(() => {
    const element = panel.current!;
    function measure() {
      const { clientWidth: w, clientHeight: h } = element;
      setCanvas(prev => prev.w === w && prev.h === h ? prev : { w, h });
    }
    const observer = new ResizeObserver(measure);
    measure();
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const { w, h } = canvas;
  return { panel, w, h };
}

export function ExpandButton({ expanded, onExpand }: Pick<Playback, 'expanded' | 'onExpand'>) {
  return (
    <button className="icon-btn expand" onClick={onExpand} title={expanded ? 'Exit expanded view' : 'Expand diagram'}
      aria-label={expanded ? 'Exit expanded view' : 'Expand diagram'}>
      {expanded ? <Minimize size={18}/> : <Maximize size={18}/>}
    </button>
  );
}
