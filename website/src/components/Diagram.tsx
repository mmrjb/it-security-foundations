import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { ArrowLeft, ArrowRight, LockKeyhole, Maximize, Minimize } from 'lucide-react';
import type { Host, Step } from '../lib/protocol';

const machines = {
  client: ['Your computer', '192.0.2.10'],
  resolver: ['DNS resolver', '192.0.2.53'],
  server: ['Web server', '203.0.113.80'],
} as const;

interface DiagramProps {
  step: Step;
  track: string;
  playing: boolean;
  duration: number;
  expanded: boolean;
  onExpand: () => void;
  onComplete: () => void;
}

// Remount just the moving packet when stepping. The canvas keeps its measured size.
function Packet({ playing, duration, onComplete, active, reply }:
  Pick<DiagramProps, 'playing' | 'duration' | 'onComplete'> & {active: string; reply: boolean}) {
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
  return <motion.g className="in-flight" style={{offsetPath:'path("'+active+'")', offsetDistance, offsetRotate:'auto'}}>
    <circle r="13" fill="currentColor" opacity=".14"/>
    <circle r="7" fill="currentColor"/>
    <path d="M-1.6-3 1.6 0-1.6 3" transform={'scale('+reverseDirection+' 1)'} stroke="var(--accent-text)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
  </motion.g>;
}

// The resolver is a separate branch. TCP, TLS and HTTP traffic bypass it.
export default function Diagram({ step, track, playing, duration, expanded, onExpand, onComplete }: DiagramProps) {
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
  const small = w < 640;
  const dns = step.stage === 'DNS';
  const reply = step.to === 'client';
  const x = w * (small ? .18 : .15);
  const y = h * (small ? .676 : .566);
  const top = h * (small ? .26 : .29);
  const size = small ? Math.min(w * .3, 122) : Math.min(w * .178, h * .526, 210);
  const nodes: Record<Host, number[]> = {
    client: [x, y, size],
    resolver: [w / 2, top, size * .82],
    server: [w - x, y, size * .91],
  };
  const branch = small
    ? 'M '+x+' '+y+' V '+(top+36)+' Q '+x+' '+top+' '+(x+36)+' '+top+' H '+w/2
    : 'M '+x+' '+y+' C '+(x+w*.15)+' '+y+', '+(w*.35)+' '+top+', '+w/2+' '+top;
  const bypass = small ? y : h * .684;
  const direct = 'M '+x+' '+y+' Q '+(x+size*.33)+' '+bypass+' '+(x+size*.85)+' '+bypass+
    ' H '+(w-x-size*.85)+' Q '+(w-x-size*.33)+' '+bypass+' '+(w-x)+' '+y;
  const active = dns ? branch : direct;
  const tagX = dns ? (small ? Math.max(x, 62) : w*.325) : w/2;
  const tagY = dns ? (small ? top-23 : (y+top)/2-41) : (small ? bypass-30 : bypass+32);
  const packet = small && step.packet === 'ServerHello + cert' ? 'ServerHello' : step.packet;
  const Arrow = reply ? ArrowLeft : ArrowRight;
  const description = machines[step.from][0]+' sends '+packet+' to '+machines[step.to][0].toLowerCase();
  return <div ref={panel} className="network" data-small={small} data-error={!!step.failure}>
    <span className="url"><LockKeyhole size={14} />https://example.com</span>
    <button className="icon-btn expand" onClick={onExpand} title={expanded ? 'Exit expanded view' : 'Expand diagram'}
      aria-label={expanded ? 'Exit expanded view' : 'Expand diagram'}>
      {expanded ? <Minimize size={18}/> : <Maximize size={18}/>}
    </button>
    <div role="img" aria-label={description}>
      <svg className="routes" width="100%" height="100%" aria-hidden="true">
        <path className="route-idle" d={dns ? direct : branch}/>
        <path className="route-live" d={active}/>
        <Packet key={track} active={active} reply={reply} playing={playing} duration={duration} onComplete={onComplete}/>
      </svg>
      {(Object.keys(nodes) as Host[]).map(id => {
        const [nx, ny, width] = nodes[id];
        return <div key={id} className={'machine '+id} style={{left:nx, top:ny, width}}>
          <img alt="" src={import.meta.env.BASE_URL+id+'.svg'} width="200" height="176" draggable="false"/>
          <div className="machine-id">
            <strong>{machines[id][0]}</strong><span>{machines[id][1]}</span>
          </div>
        </div>;
      })}
      <span className="packet-tag" style={{left:tagX, top:tagY}}>
        {reply && <Arrow size={15}/>} {packet} {!reply && <Arrow size={15}/>}
      </span>
    </div>
  </div>;
}
