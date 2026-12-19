import { useEffect, useRef, useState } from 'react';
import { BookOpen, Box, Check, ChevronDown, CircleAlert, Layers, ListTree,
  Pause, Play, RotateCcw, SkipBack, SkipForward, SlidersHorizontal } from 'lucide-react';
import { scenarios, type Stage, type Step } from '../lib/protocol';
import Diagram from './Diagram';

const base = import.meta.env.BASE_URL;
const stages: Stage[] = ['DNS', 'TCP', 'TLS', 'HTTP'];
const protocols: Record<Stage, string> = {
  DNS: 'Domain Name System',
  TCP: 'Transmission Control Protocol',
  TLS: 'Transport Layer Security',
  HTTP: 'Hypertext Transfer Protocol',
};
const layers = [
  ['Application', 'DNS and HTTP define the messages applications exchange.'],
  ['Presentation', 'TLS protects the data. Layer 6 is an approximate fit for this part of TLS.'],
  ['Session', 'Applications manage conversations across requests.'],
  ['Transport', 'TCP provides an ordered stream. This DNS example uses UDP instead.'],
  ['Network', 'IP addresses identify the endpoints of each packet.'],
  ['Data link', 'Frames carry data across a local link.'],
  ['Physical', 'Signals carry the bits over a cable or through the air.'],
];

function Inspector({ step }: {step: Step}) {
  const [osi, showOsi] = useState(false);
  const layer = step.stage === 'TCP' ? 3 : step.stage === 'TLS' ? 1 : 0;
  return <section className="inspector" aria-label="Inspect the current step">
    <div className="inspect-switch" role="group" aria-label="Information to display">
      <button onClick={() => showOsi(false)} aria-pressed={!osi}><Box size={17}/>Packet details</button>
      <button onClick={() => showOsi(true)} aria-pressed={osi}><Layers size={17}/>OSI model</button>
    </div>
    {osi ? <div className="osi">
      <ol reversed>{layers.map(([name], i) =>
        <li key={name} aria-current={layer === i ? 'step' : undefined}>
          <span>{7-i}</span>{name}{layer === i && <b>{step.stage}</b>}
        </li>)}
      </ol>
      <p>{layers[layer][1]}</p>
    </div> : <dl>{step.details.map(([name,value]) =>
      <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
    </dl>}
  </section>;
}

export default function Lab() {
  const [scenario, setScenario] = useState('success');
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const [revision, resetTrack] = useState(0);
  const frame = useRef<HTMLElement>(null);
  const { steps } = scenarios[scenario];
  const step = steps[index];
  const last = index === steps.length-1;
  const duration = 5000 / speed;

  function goTo(next: number) {
    setPlaying(false);
    setFinished(false);
    setIndex(Math.max(0, Math.min(steps.length-1, next)));
    resetTrack(n => n+1);
  }
  function toggle() {
    if (finished) {
      setFinished(false);
      setIndex(0);
      resetTrack(n => n+1);
    }
    setPlaying(value => !value);
  }
  function advance() {
    if (last) {
      setFinished(true);
      setPlaying(false);
    } else setIndex(index+1);
  }
  function expand() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (expanded) setExpanded(false);
    else if (document.fullscreenEnabled && frame.current?.requestFullscreen) {
      void frame.current.requestFullscreen().catch(() => setExpanded(true));
    } else setExpanded(true);
  }
  useEffect(() => {
    function sync() { setExpanded(!!document.fullscreenElement); }
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (event.key === 'Escape') { setExpanded(false); return; }
      if (event.altKey || event.ctrlKey || event.metaKey ||
        (event.target as Element)?.closest('select,input,textarea,[contenteditable]')) return;
      if (event.key === 'ArrowLeft') goTo(index-1);
      else if (event.key === 'ArrowRight') goTo(index+1);
      else if (event.code === 'Space' && !(event.target as Element)?.closest('button,a')) toggle();
      else return;
      event.preventDefault();
    }
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  });

  return <>
    <header className="lab-heading">
      <div>
        <h1>How a website opens</h1>
        <p>Follow a web request from DNS lookup to the first response.</p>
      </div>
      <label className="scenario">
        <SlidersHorizontal size={17} aria-hidden="true"/>
        <select value={scenario} aria-label="Choose a request scenario" onChange={event => {
          setScenario(event.target.value);
          goTo(0);
        }}>
          {Object.entries(scenarios).map(([id, s]) => <option key={id} value={id}>{s.label}</option>)}
        </select>
        <ChevronDown size={16} aria-hidden="true"/>
      </label>
    </header>
    <section ref={frame} className={'lab-frame'+(expanded ? ' expanded' : '')} aria-label="Interactive request diagram">
      <Diagram track={index+'-'+revision} step={step} playing={playing} duration={duration}
        expanded={expanded} onExpand={expand} onComplete={advance} />
      {expanded && <div className="caption" aria-live="polite"><strong>{step.title}</strong> {step.explanation}</div>}
      <div className="player">
        <div className="transport">
          <button className="icon-btn" disabled={index === 0} onClick={() => goTo(index-1)} aria-label="Previous step" title="Previous step (←)"><SkipBack size={18}/></button>
          <button className="play" onClick={toggle} title="Play or pause (space)">
            {playing ? <Pause size={17} fill="currentColor"/> : <Play size={17} fill="currentColor"/>}
            {playing ? 'Pause' : finished ? 'Replay' : 'Play'}
          </button>
          <button className="icon-btn" disabled={last} onClick={() => goTo(index+1)} aria-label="Next step" title="Next step (→)"><SkipForward size={18}/></button>
        </div>
        <div className="timeline" role="group" aria-label="Jump to protocol">
          {stages.map(stage => {
            const start = steps.findIndex(s => s.stage === stage);
            const current = step.stage === stage;
            return <button key={stage} disabled={start < 0} onClick={() => goTo(start)}
              aria-current={current ? 'step' : undefined} className={start >= 0 && start <= index ? 'visited' : ''}
              title={start < 0 ? 'Unreachable in this scenario' : protocols[stage]}>
              <span>{stage}{start >= 0 && start < index && !current && <Check size={14}/>}</span>
              <span className="segment">
                {steps.filter(s => s.stage === stage).map((s, i) =>
                  <i key={s.packet} data-done={start+i <= index} data-error={s.failure && current && last}/>)}
              </span>
            </button>;
          })}
        </div>
        <div className="options">
          <label className="speed">
            <select aria-label="Playback speed" value={speed} onChange={event => setSpeed(Number(event.target.value))}>
              {[.5, 1, 1.5, 2].map(n => <option key={n} value={n}>{n}×</option>)}
            </select>
            <ChevronDown size={15}/>
          </label>
          <button className="icon-btn" aria-label="Restart from the first step" title="Reset" onClick={() => goTo(0)}><RotateCcw size={18}/></button>
        </div>
      </div>
    </section>
    <div className="examine">
      <section className="explain">
        <div aria-live="polite" aria-atomic="true">
          <div className="index-label" role="status">
            <span className={step.failure ? 'fail' : ''}>{step.failure && <CircleAlert size={14}/>}{step.stage}</span>
            {'Step '+(index+1)+' of '+steps.length}
          </div>
          <h2>{step.title}</h2>
          <p>{step.explanation}</p>
        </div>
        <div className="lab-links">
          {step.stage === 'DNS'
            ? <a className="lab-link" href={base+'lessons/04-dns-resolution/'}><BookOpen size={17}/>DNS resolution</a>
            : <a className="lab-link" href={base+'lessons/01-osi-and-tcp-ip/'}><BookOpen size={17}/>How a web request travels</a>}
          <a className="lab-link" href={base+'quiz/?topic=lab'}><ListTree size={17}/>Take lab quiz</a>
        </div>
      </section>
      <Inspector step={step}/>
    </div>
    <details className="notes">
      <summary>About this simulation</summary>
      <p>This example opens a new connection to example.com with no cached DNS answer. It uses IPv4, TCP port 443, TLS 1.3 and HTTP/1.1. The IP addresses are examples. No traffic is sent to these hosts.</p>
      <p>Each step groups related messages, which can span several packets. HTTP details show what the endpoints can read after decryption. With a cached address, a reused connection or HTTP/3 over QUIC, the sequence changes.</p>
      <p>Explore the specifications for <a href="https://www.rfc-editor.org/rfc/rfc1035#section-4">DNS</a>, <a href="https://www.rfc-editor.org/rfc/rfc9293#section-3.5">TCP</a>, <a href="https://www.rfc-editor.org/rfc/rfc8446#section-2">TLS</a> and <a href="https://www.rfc-editor.org/rfc/rfc9112#section-3">HTTP</a>.</p>
    </details>
  </>;
}
