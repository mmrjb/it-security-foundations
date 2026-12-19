export type Stage = 'DNS' | 'TCP' | 'TLS' | 'HTTP';
export type Host = 'client' | 'resolver' | 'server';

export interface Step {
  stage: Stage;
  from: Host;
  to: Host;
  packet: string;
  title: string;
  explanation: string;
  details: [string, string][];
  failure?: boolean;
}

// A fresh HTTPS connection over TCP, using illustrative addresses from RFC 5737.
// Each step represents a logical exchange in one direction. A TLS flight or
// HTTP message can span several packets. HTTP fields show the decrypted view.
export const steps: Step[] = [
  // https://www.rfc-editor.org/rfc/rfc1035#section-4
  {
    stage: 'DNS',
    from: 'client',
    to: 'resolver',
    packet: 'DNS query',
    title: 'DNS lookup',
    explanation: 'Your computer asks its DNS resolver for the IPv4 address of example.com so the browser knows where to connect.',
    details: [
      ['Source', '192.0.2.10:53001'],
      ['Destination', '192.0.2.53:53'],
      ['Transport', 'UDP'],
      ['Query name', 'example.com'],
      ['Record type', 'A (IPv4)'],
    ],
  },
  {
    stage: 'DNS',
    from: 'resolver',
    to: 'client',
    packet: 'DNS answer',
    title: 'The resolver finds an address',
    explanation: 'The resolver returns 203.0.113.80. Your computer can reuse this answer for five minutes before the record expires.',
    details: [
      ['Source', '192.0.2.53:53'],
      ['Destination', '192.0.2.10:53001'],
      ['Response code', 'NOERROR'],
      ['A record', '203.0.113.80'],
      ['Time to live', '300 seconds'],
    ],
  },
  // https://www.rfc-editor.org/rfc/rfc9293#section-3.5
  {
    stage: 'TCP',
    from: 'client',
    to: 'server',
    packet: 'SYN',
    title: 'Start a TCP connection',
    explanation: 'Your computer sends a SYN to the server’s HTTPS port. It picks a starting sequence number to track the bytes it will send.',
    details: [
      ['Source', '192.0.2.10:51000'],
      ['Destination', '203.0.113.80:443'],
      ['Flag', 'SYN'],
      ['Sequence number', '1000'],
    ],
  },
  {
    stage: 'TCP',
    from: 'server',
    to: 'client',
    packet: 'SYN-ACK',
    title: 'The server replies',
    explanation: 'The server acknowledges your SYN and sends its own starting number. It expects 1001 next because the SYN uses one sequence number.',
    details: [
      ['Source', '203.0.113.80:443'],
      ['Destination', '192.0.2.10:51000'],
      ['Flags', 'SYN, ACK'],
      ['Sequence number', '4000'],
      ['Acknowledgment', '1001'],
    ],
  },
  {
    stage: 'TCP',
    from: 'client',
    to: 'server',
    packet: 'ACK',
    title: 'Complete the three-way handshake',
    explanation: 'Your computer acknowledges the server’s SYN. Both sides now know which byte to expect next, and the browser can start TLS.',
    details: [
      ['Source', '192.0.2.10:51000'],
      ['Destination', '203.0.113.80:443'],
      ['Flag', 'ACK'],
      ['Sequence number', '1001'],
      ['Acknowledgment', '4001'],
    ],
  },
  // https://www.rfc-editor.org/rfc/rfc8446#section-2
  {
    stage: 'TLS',
    from: 'client',
    to: 'server',
    packet: 'ClientHello',
    title: 'Offer security settings',
    explanation: 'The browser names the site it wants, offers TLS versions and shares public key material. The server will choose compatible settings.',
    details: [
      ['Message', 'ClientHello'],
      ['Server name', 'example.com'],
      ['Offered version', 'TLS 1.3'],
      ['Key share group', 'X25519'],
      ['Protocol offered', 'http/1.1'],
    ],
  },
  {
    stage: 'TLS',
    from: 'server',
    to: 'client',
    packet: 'ServerHello + cert',
    title: 'Check the server’s identity',
    explanation: 'The server selects TLS settings, then sends its certificate and a signature. The browser checks the certificate chain, site name and expiration date.',
    details: [
      ['Version', 'TLS 1.3'],
      ['Key share group', 'X25519'],
      ['Protocol selected', 'http/1.1'],
      ['Certificate name', 'example.com'],
      ['Signature', 'CertificateVerify'],
      ['Final message', 'Finished'],
    ],
  },
  {
    stage: 'TLS',
    from: 'client',
    to: 'server',
    packet: 'Finished',
    title: 'Confirm the secure connection',
    explanation: 'The browser verifies the server’s identity and sends its Finished message. The server checks it to confirm that both sides agree on the handshake.',
    details: [
      ['Message', 'Finished'],
      ['Version', 'TLS 1.3'],
      ['Certificate', 'Verified'],
      ['Application protocol', 'HTTP/1.1'],
    ],
  },
  // https://www.rfc-editor.org/rfc/rfc9112#section-3
  // https://www.rfc-editor.org/rfc/rfc9110#section-15.3.1
  {
    stage: 'HTTP',
    from: 'client',
    to: 'server',
    packet: 'GET /',
    title: 'Ask for the home page',
    explanation: 'The browser sends an encrypted HTTP request. GET asks the server for a resource, and the slash selects the site’s home page.',
    details: [
      ['Request line', 'GET / HTTP/1.1'],
      ['Host', 'example.com'],
      ['Accept', 'text/html'],
      ['Protection', 'TLS 1.3'],
    ],
  },
  {
    stage: 'HTTP',
    from: 'server',
    to: 'client',
    packet: '200 OK',
    title: 'The page starts to load',
    explanation: 'The server returns the HTML. The browser reads it, starts drawing the page and requests any linked stylesheets, scripts and images.',
    details: [
      ['Status line', 'HTTP/1.1 200 OK'],
      ['Content-Type', 'text/html'],
      ['Body', 'HTML document'],
      ['Protection', 'TLS 1.3'],
    ],
  },
];

export const scenarios: Record<string, { label: string; steps: Step[] }> = {
  success: { label: 'Successful request', steps },
  dns: {
    label: 'DNS failure',
    steps: [
      steps[0],
      {
        stage: 'DNS',
        from: 'resolver',
        to: 'client',
        packet: 'SERVFAIL',
        title: 'The lookup failed',
        explanation: 'The resolver couldn’t complete the lookup. Without an address the browser can’t start TCP. Check the resolver’s health and retry the query.',
        details: [
          ['Source', '192.0.2.53:53'],
          ['Destination', '192.0.2.10:53001'],
          ['Response code', 'SERVFAIL (2)'],
          ['Answer count', '0'],
        ],
        failure: true,
      },
    ],
  },
  tls: {
    label: 'Expired certificate',
    steps: [
      ...steps.slice(0, 7),
      {
        // https://www.rfc-editor.org/rfc/rfc8446#section-6.2
        stage: 'TLS',
        from: 'client',
        to: 'server',
        packet: 'TLS alert',
        title: 'The certificate has expired',
        explanation: 'The browser stops before sending the HTTP request. Check the device clock. If it’s correct, the site owner needs to renew the certificate.',
        details: [
          ['Message', 'TLS alert'],
          ['Alert code', '45'],
          ['Description', 'certificate_expired'],
          ['HTTP request', 'Never sent'],
        ],
        failure: true,
      },
    ],
  },
};

export const questions: { prompt: string; choices: string[]; correct: number; explanation: string }[] = [
  {
    prompt: 'What does the browser learn from the DNS A record?',
    choices: ['The server’s HTTPS port', 'The server’s IPv4 address', 'The home page’s HTML'],
    correct: 1,
    explanation: 'An A record maps a name to an IPv4 address. The browser uses that address to reach the server.',
  },
  {
    prompt: 'The server sends SYN-ACK. What does your computer send to finish the TCP handshake?',
    choices: ['ACK', 'SYN', 'ServerHello'],
    correct: 0,
    explanation: 'The final ACK confirms receipt of the server’s SYN. Both sides have now acknowledged each other’s starting sequence number.',
  },
  {
    prompt: 'TCP is connected, but the site’s certificate has expired. Where does this request stop?',
    choices: ['During DNS lookup', 'After the HTTP response', 'During the TLS handshake'],
    correct: 2,
    explanation: 'The browser checks the certificate during TLS. In this example it ends the handshake before sending GET.',
  },
  {
    prompt: 'Which message asks for the home page?',
    choices: ['ClientHello', 'GET / HTTP/1.1', 'HTTP/1.1 200 OK'],
    correct: 1,
    explanation: 'GET is the HTTP method and / is the path. The browser sends the request through the encrypted connection.',
  },
  {
    prompt: 'The server returned 200 OK for the HTML. Why might the browser send more requests?',
    choices: ['To fetch linked images and styles', 'To repeat the TCP handshake for every byte', 'To confirm the DNS record'],
    correct: 0,
    explanation: 'A successful response covers the requested resource. The HTML can point to more files the browser needs to display the page.',
  },
];
