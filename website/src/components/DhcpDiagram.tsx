import { Radio, TimerOff, Cable } from 'lucide-react';
import { address, server, type DhcpStep } from '../lib/dhcp';
import { ExpandButton, Packet, useCanvas, type Playback } from './DiagramParts';

interface Props extends Playback {
  steps: DhcpStep[];
  index: number;
}

// One row per exchange keeps the direction and order visible while stepping.
export default function DhcpDiagram({ steps, index, track, playing, duration, expanded, onExpand, onComplete }: Props) {
  const { panel, w, h } = useCanvas();
  const step = steps[index];
  const small = w < 640;
  const left = w * (small ? .18 : .246);
  const right = w - left;
  const start = small ? 162 : 52;
  const gap = (h - start - 8) / steps.length;
  const row = (i: number) => start + gap * (i + .76);
  const hostX = small ? left : w * .129;
  const hostY = small ? 78 : h * .46;
  const width = small ? 72 : Math.min(w * .19, h * .52, 200);
  const configured = step.delivery === 'Unicast' || step.stage === 'ACK';
  const clientIP = configured ? address : '0.0.0.0';
  const hosts = [
    { id: 'client', name: 'Your computer', ip: clientIP, x: hostX },
    { id: 'server', name: 'DHCP server', ip: server, x: w - hostX },
  ];
  const reply = step.from === 'server';
  const destination = step.delivery === 'Broadcast' ? '255.255.255.255' : reply ? address : server;
  const direction = reply ? 'Server to computer' : 'Computer to server';
  const description = step.failure ? 'No offer arrived. Your computer has no lease.'
    : direction + '. ' + step.packet + '. ' + step.delivery + ' to ' + destination + '. ' + step.summary + '.';
  const Transport = step.failure ? TimerOff : step.delivery === 'Broadcast' ? Radio : Cable;
  const path = (i: number) => 'M '+left+' '+row(i)+' H '+right;

  return <div ref={panel} className="network dhcp-diagram" data-small={small} data-error={!!step.failure}>
    <span className="url"><Transport size={16} aria-hidden />{step.delivery}{!step.failure && ' · '+destination}</span>
    <ExpandButton expanded={expanded} onExpand={onExpand} />
    <div role="img" aria-label={description}>
      <svg className="routes" width="100%" height="100%" aria-hidden="true">
        {[left, right].map(x => <path key={x} className="dhcp-lane" d={'M '+x+' '+start+' V '+(h-10)}/>)}
        {steps.map((s, i) => {
          const head = s.from === 'server' ? left : right;
          return <g key={s.stage} className="dhcp-arrow" data-active={index === i} data-sent={index > i}>
            <path d={path(i)} strokeDasharray={s.failure ? '5 7' : undefined}/>
            {s.from ? <path d="M -9 -5 L 0 0 L -9 5"
              transform={'translate('+head+' '+row(i)+') scale('+(s.from === 'server' ? -1 : 1)+' 1)'}/>
              : <path d="M -6 -6 L 6 6 M 6 -6 L -6 6" transform={'translate('+w/2+' '+row(i)+')'}/>}
          </g>;
        })}
        <Packet key={track} active={step.failure ? '' : path(index)} reply={reply}
          playing={playing} duration={duration} onComplete={onComplete}/>
      </svg>
      {hosts.map(host => <div key={host.id} className={'machine '+host.id}
        style={{left:host.x, top:hostY, width}}>
        <img alt="" src={import.meta.env.BASE_URL+host.id+'.svg'} width="200" height="176" draggable="false"/>
        <div className="machine-id">
          <strong>{host.name}</strong><span>{host.ip}</span>
        </div>
      </div>)}
      {steps.map((s, i) => <div className="dhcp-row" key={s.stage}
        style={{top:row(i)-(small ? 20 : 26)}} data-active={index === i}>
        <span className={index === i ? 'packet-tag' : 'dhcp-name'}>{s.packet}</span>
        {!small && <span>{s.summary}</span>}
      </div>)}
    </div>
  </div>;
}
