// The interactive player and the downloadable GIFs use these same diagrams.
// The only inputs to the SVG helpers are the lesson constants below.
const mint = '#5befc8', blue = '#82beff', violet = '#c4a4ff', gold = '#ffd083';
const ink = '#eff5ff', dim = '#acbdd4', line = '#384761', bg = '#0e1520', panel = '#192436';
const rect = (x,y,w,h,fill=panel,stroke=line,r=10) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const text = (x,y,content,size=24,color=ink,weight=500,anchor='middle') =>
  `<text x="${x}" y="${y}" fill="${color}" font-family="Arial, sans-serif" font-weight="${weight}" font-size="${size}" text-anchor="${anchor}">${content}</text>`;
const path = (d,stroke=line,width=3) =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
const chip = (x,y,w,h,label,shade,active=true,size=24) =>
  rect(x,y,w,h,active ? shade : panel,active ? shade : line) +
  text(x+w/2,y+h/2+size*.35,label,size,active ? bg : dim,700);
const heading = (x,y,label) => text(x,y,label,23,dim,600);
const device = (x,y,name,color) =>
  rect(x-81,y-28,162,56,panel,color) + text(x,y+8,name,24,color,700);

// An existing TCP connection carries this lesson's plain HTTP request.
function encapsulation(i, packet) {
  const fields = [['Ethernet','MAC',mint], ['IP','Server IP',blue], ['TCP','Port 80',gold], ['HTTP','GET /',violet]];
  const depth = [1,2,3,4,4,3,2,1][i];
  let out = '';
  for (const [j,[name,value,c]] of fields.entries()) {
    const x = 26+189*j, enabled = 4-j <= depth;
    out += rect(x,100,177,106,enabled ? panel : bg, enabled ? c : line);
    out += text(x+88,142,name,25,enabled ? c : dim,700);
    out += text(x+88,181,enabled ? value : '–',26,enabled ? ink : dim);
  }
  out += path('M 190 288 H 610',i === 4 ? mint : line,4);
  out += packet + device(111,288,'Browser',i < 5 ? mint : dim);
  out += device(400,288,'Switch',i === 4 ? mint : dim);
  out += device(689,288,'Server',i >= 4 ? mint : dim);
  return out;
}

function layers(i) {
  const osi = ['Application','Presentation','Session','Transport','Network','Data link','Physical'];
  const matches = [[0,3,'Application','HTTP'], [3,1,'Transport','TCP'], [4,1,'Internet','IP'], [5,2,'Link','Ethernet']];
  let out = heading(172,88,'OSI')+heading(584,88,'TCP/IP');
  for (const [j,[start,count,name,example]] of matches.entries()) {
    const y = 100+36*start, h = count*36-5;
    const c = [violet,gold,blue,mint][j];
    for (let k=start;k<start+count;k++) {
      out += chip(32,100+36*k,280,31,(7-k)+'   '+osi[k],c,i===j,22);
    }
    out += path('M 316 '+(y+h/2)+' h 70', i===j ? c : line);
    out += chip(391,y,225,h,name,c,i===j,22);
    out += text(696,y+h/2+7,example,22,i===j ? c : dim,600);
  }
  return out;
}

function mask(i) {
  const rows = [['IPv4','192','168','1','10'],['Mask','255','255','255','0'],['Network','192','168','1','0']];
  let out = heading(364,97,'24 network bits')+heading(697,97,'8 host bits');
  rows.forEach(([name,...octets],row) => {
    const y = 111+row*72;
    out += text(29,y+36,name,24,dim,600,'start');
    octets.forEach((value,k) => {
      const shown = row===0 || (row===1 && i>=1) || (row===2 && (i>=3 || (i===2 && k<3)));
      const active = shown && (i<2 || (i===2 ? k<3 : i===3 ? k===3 : row===2));
      out += chip(166+k*153,y,142,54,shown ? value : '–',k<3 ? blue : gold,active,29);
    });
  });
  return out+text(400,349,['192.168.1.10/24','255.255.255.0','192.168.1  stays','10 AND 0 = 0','192.168.1.0/24'][i],24,mint,700);
}

function delivery(i, packet) {
  const isLocal = i < 2;
  const peer = isLocal ? mint : dim, router = isLocal ? dim : blue;
  let out = path('M 126 222 H 287',isLocal ? mint : blue,4) +
    path('M 287 222 L 424 127 H 626',isLocal ? mint : line,4) +
    path('M 287 222 L 424 291 H 670',isLocal ? line : blue,4);
  out += packet + device(111,222,'Your PC',mint)+text(111,279,'192.168.1.10',22);
  out += device(295,222,'Switch',ink);
  out += device(620,127,'Local peer',peer)+text(620,183,'192.168.1.20',23,peer);
  out += device(475,291,'Router',router)+text(475,346,'192.168.1.1',22,router);
  out += device(683,291,'Server',router)+text(683,346,'192.168.2.20',22,router);
  return out+text(32,102,'192.168.1.0/24',25,dim,600,'start');
}

function blocks(i) {
  const block = i-2;
  const values = ['00','01','10','11'];
  let out = text(400,103,'192.168.1.0/24',28,ink,700);
  out += rect(30,124,740,51,panel,blue)+text(400,158,'256 addresses',25,blue,700);
  const links = [122,307,492,677];
  for (const [j,x] of links.entries()) {
    const start = j*64;
    const active = i===1 || j===block, shade = active ? mint : dim;
    out += path('M '+x+' 176 v 28',active ? mint : line);
    out += chip(x-87,205,174,55, i ? start+' – '+(start+63) : '?', mint,active,25);
    out += text(x,299,i ? values[j] : '',25,shade,700);
  }
  const summary = i<2 ? ['One network with 8 host bits','Two new prefix bits give four choices'][i] :
    'Hosts .'+(block*64+1)+' – .'+(block*64+62)+'      Broadcast .'+(block*64+63);
  return out+text(400,347,summary,24,ink,600);
}

function membership(i) {
  const n = [70,70,70,100,130][i];
  const bits = n.toString(2).padStart(8,'0');
  const net = n & 192;
  let out = '';
  for (const [row,label] of ['Address','Mask','Network'].entries()) {
    const y = 90+row*61;
    out += text(28,y+32,label,23,dim,600,'start');
    for(let k=0;k<8;k++) {
      const bit = [bits,'11000000',net.toString(2).padStart(8,'0')][row][k];
      out += chip(153+k*65,y,55,46,i>=row ? bit : '–',k<2 ? mint : blue,i>=row && (k<2 || i===0),25);
    }
    out += text(718,y+32,i>=row ? [n,192,net][row] : '',24,ink,700);
  }
  return out+text(400,310,i>=2 ? '192.168.1.'+net+'/26' : '192.168.1.'+n+'/26',28,mint,700)+
    text(400,348,i>=2 ? 'Range .'+net+' – .'+(net+63) : 'Last octet in binary',23,dim);
}

// A fixed arrowhead keeps the message direction visible even on a paused frame.
function dnsArrow([[from,y],[to]], color) {
  const d = Math.sign(to-from);
  const tip = to+24*d;
  return path(`M ${from-14*d} ${y} H ${tip} m ${-12*d} -11 L ${tip} ${y} l ${-12*d} 11`,color,4);
}

// Keep the resolver at the centre. Each referral comes back to it before the
// next query goes out, so the servers never appear to forward the request.
const dnsPaths = [
  [[160,192],[250,192]],
  [[480,106],[562,106]], [[562,106],[480,106]],
  [[480,192],[562,192]], [[562,192],[480,192]],
  [[480,278],[562,278]], [[562,278],[480,278]],
  [[250,192],[160,192]],
];

function dnsResolution(i, packet) {
  const peers = [['Root server'],['.com server'],['Authoritative','for example.com']];
  const peer = Math.floor((i-1)/2);
  const color = i>=6 ? mint : (i===2 || i===4) ? violet : blue;
  const client = i===0 || i===7 ? color : dim;
  let out = path('M 130 192 H 280 M 450 106 H 592 M 450 192 H 592 M 450 278 H 592');
  out += rect(25,160,105,64,panel,client)+text(77,200,'Client',24,client,700);
  out += rect(280,74,170,237,panel,color);
  out += text(365,184,'Recursive',25,color,700)+text(365,215,'resolver',25,color,700);
  for (const [j,[name,zone]] of peers.entries()) {
    const y = 106+86*j, c = peer===j ? color : dim;
    out += rect(592,y-34,186,68,panel,c);
    out += text(685,y+(zone ? -5 : 8),name,23,c,700);
    if (zone) out += text(685,y+22,zone,21,c);
  }
  const messages = ['What is the IPv4 address of example.com?','Which servers handle .com?',
    'Referral to the .com name servers','Which servers handle example.com?',
    'Referral to the example.com name servers','What is the A record for example.com?',
    'example.com   A   203.0.113.80','example.com   A   203.0.113.80'];
  return out+dnsArrow(dnsPaths[i],color)+packet+text(400,355,messages[i],25,color,700);
}

const cachePaths = {
  0: [[568,301],[516,301]],
  1: [[284,301],[221,301]],
  3: [[516,301],[568,301]],
};

function dnsCache(i, packet) {
  const remaining = [300,180,0,0][i];
  const color = remaining ? mint : gold;
  let out = text(30,104,'example.com   A',25,ink,700,'start');
  out += text(770,104,remaining ? '203.0.113.80' : 'Expired',25,color,700,'end');
  out += rect(30,126,740,35,panel,line,6);
  if (remaining) out += rect(30,126,740*remaining/300,35,mint,mint,6);
  out += text(30,205,['0 s elapsed','120 s elapsed','300 s elapsed','Next request'][i],25,dim,600,'start');
  out += text(770,205,'TTL remaining   '+remaining+' s',25,color,700,'end');
  out += path('M 190 301 H 610');
  out += device(109,301,'Client',i===1 ? mint : dim);
  out += device(400,301,'Resolver',color);
  const server = i===0 || i===3 ? blue : dim;
  out += rect(601,263,178,76,panel,server);
  out += text(690,296,'Authoritative',23,server,700)+text(690,324,'server',23,server,700);
  return out+(cachePaths[i] ? dnsArrow(cachePaths[i],i===1 ? mint : blue)+packet : '');
}

export const walkthroughs = {
  'web-request-journey': {
    label: 'Follow a web request',
    draw: encapsulation,
    paths: {4: [[193,288],[318,288],[482,288],[606,288]]},
    steps: [
      ['Ask for the page','The browser writes GET / for the home page.'],
      ['Add the TCP header','Port 80 identifies the HTTP service.'],
      ['Add the IP header','The destination IP identifies the server.'],
      ['Build the Ethernet frame','Use the server’s MAC on this local network.'],
      ['Cross the local network','The switch forwards the frame to the server.'],
      ['Check the Ethernet frame','Ethernet passes the IP packet upward.'],
      ['Read the IP packet','IP hands the enclosed segment to TCP.'],
      ['Deliver the HTTP request','TCP delivers the bytes to the web service.'],
    ],
  },
  'osi-and-tcp-ip': {
    label: 'Compare the layers',
    draw: layers,
    steps: [
      ['Group the top three layers','TCP/IP combines the three application jobs.'],
      ['Deliver data to a service','TCP belongs to the transport layer in both models.'],
      ['Address the destination','IP provides addressing across networks.'],
      ['Send bits on the local link','The link group covers framing and signaling.'],
    ],
  },
  'ipv4-address-and-mask': {
    label: 'Apply a subnet mask',
    draw: mask,
    steps: [
      ['Read the four octets','The slash tells us 24 bits form the prefix.'],
      ['Write the /24 mask','Three groups of eight ones give three 255s.'],
      ['Keep the prefix','A one in the mask keeps that address bit.'],
      ['Clear the host bits','All eight host bits become zero.'],
      ['Name the network','The host .10 belongs to the .0/24 network.'],
    ],
  },
  'ipv4-local-or-gateway': {
    label: 'Choose a route',
    draw: delivery,
    paths: {
      1: [[193,222],[295,222],[424,127],[535,127]],
      3: [[193,222],[295,222],[424,291],[470,291]],
      4: [[552,291],[606,291]],
    },
    steps: [
      ['Compare the local peer','Both addresses share the 192.168.1.0/24 prefix.'],
      ['Deliver locally','The switch forwards the frame to the peer.'],
      ['Try the remote server','192.168.2.20 belongs to a different /24.'],
      ['Use the default gateway','The local frame goes to the router at .1.'],
      ['Forward to the server','The IP destination stays 192.168.2.20.'],
    ],
  },
  'subnetting-four-networks': {
    label: 'Split a /24',
    draw: blocks,
    steps: [
      ['Start with a /24','Eight host bits allow 256 addresses.'],
      ['Borrow two bits for /26','Six host bits leave 64 addresses per block.'],
      ...[0,64,128,192].map(n => ['192.168.1.'+n+'/26',
        'Prefix bits '+(n/64).toString(2).padStart(2,'0')+' select the block starting at .'+n+'.']),
    ],
  },
  'subnetting-find-network': {
    label: 'Find the subnet',
    draw: membership,
    steps: [
      ['Find the subnet for .70','Write the last octet as eight bits.'],
      ['Apply the /26 mask','Keep the first two bits of this octet.'],
      ['Clear the six host bits','The remaining one bit has a value of 64.'],
      ['Compare .100 with .70','Both use the .64/26 network and can talk locally.'],
      ['Compare .130 with .70','The .128/26 network needs a routed path.'],
    ],
  },
  'dns-resolution': {
    label: 'Follow a DNS lookup',
    draw: dnsResolution,
    paths: dnsPaths,
    steps: [
      ['Ask for an IPv4 address','The client asks its resolver for example.com’s A record.'],
      ['Start at the root','With an empty cache, the resolver asks a root server.'],
      ['Read the first referral','The root lists name servers for the .com zone.'],
      ['Ask a .com name server','The resolver follows the referral to a .com server.'],
      ['Read the second referral','The reply lists name servers for example.com.'],
      ['Ask the authoritative server','The resolver asks a server for the example.com zone.'],
      ['Receive the A record','The example IPv4 address is 203.0.113.80.'],
      ['Reply to the client','The resolver returns the IPv4 address to the client.'],
    ],
  },
  'dns-cache': {
    label: 'Watch a DNS cache entry expire',
    draw: dnsCache,
    paths: cachePaths,
    steps: [
      ['Cache the answer','The resolver stores the A record with a 300 s TTL.'],
      ['Answer from cache','After 120 seconds, the reply carries a TTL of 180 s.'],
      ['Reach the expiry time','At 300 seconds the cached A record expires.'],
      ['Look up the address again','The resolver uses a cached referral for a fresh lookup.'],
    ],
  },
};

// A point travelling at a constant speed along the current local path.
export function position(points, fraction) {
  const lengths = points.slice(1).map(([x,y],i) => Math.hypot(x-points[i][0],y-points[i][1]));
  let distance = fraction*lengths.reduce((sum,n) => sum+n,0);
  for (const [i,length] of lengths.entries()) {
    if (distance <= length) {
      return points[i].map((v,j) => v+(points[i+1][j]-v)*distance/length);
    }
    distance -= length;
  }
  return points.at(-1);
}

export function diagram(scene, i, fraction=.5, includeCaption=false) {
  const [title,detail] = scene.steps[i];
  const points = scene.paths?.[i];
  const [x,y] = points ? position(points,fraction) : [0,0];
  const packet = points ? `<g data-packet="" transform="translate(${x} ${y})"><circle r="14" fill="${gold}" stroke="${bg}" stroke-width="3"/><circle r="5" fill="${bg}"/></g>` : '';
  const height = includeCaption ? 434 : 374;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="${height}" viewBox="0 0 800 ${height}" aria-hidden="true">
    ${rect(0,0,800,height,bg,bg,0)}
    ${text(28,49,title,30,ink,700,'start')}
    ${text(770,48,(i+1)+' / '+scene.steps.length,24,mint,700,'end')}
    ${scene.draw(i, packet)}
    ${includeCaption ? text(400,409,detail,25,mint,600) : ''}
  </svg>`;
}
