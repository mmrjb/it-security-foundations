import type { Step } from './protocol';

export interface DhcpStep extends Pick<Step, 'packet' | 'title' | 'explanation' | 'details' | 'failure'> {
  stage: 'Discover' | 'Offer' | 'Request' | 'ACK' | 'Timeout';
  from: 'client' | 'server' | null;
  delivery: 'Broadcast' | 'Unicast' | 'No reply';
  summary: string;
}

export const address = '192.0.2.10';
export const server = '192.0.2.2';
const lease: [string, string][] = [
  ['Lease time', '8 hours'],
  ['Subnet mask', '255.255.255.0'],
  ['Default gateway', '192.0.2.1'],
  ['DNS resolver', '192.0.2.53'],
];

// RFC 2131 §§3.1, 4.1. The client sets the broadcast flag and there is no relay.
const discover: DhcpStep = {
  stage: 'Discover', packet: 'DHCPDISCOVER', from: 'client', delivery: 'Broadcast',
  summary: 'Find a server',
  title: 'Ask for network settings',
  explanation: 'Your computer just joined the network. It has no IPv4 address yet, so it uses 0.0.0.0 as its source. It sends a broadcast to everyone on the local network to find a DHCP server.',
  details: [
    ['Source', '0.0.0.0:68'],
    ['Destination', '255.255.255.255:67'],
    ['Transport', 'UDP'],
    ['Broadcast flag', 'Set'],
    ['Transaction ID', '0x3D72A601'],
  ],
};

export const dhcpSteps: DhcpStep[] = [
  discover,
  {
    stage: 'Offer', packet: 'DHCPOFFER', from: 'server', delivery: 'Broadcast',
    summary: 'Offer ' + address,
    title: 'Offer an available address',
    explanation: 'The server offers 192.0.2.10 for eight hours. That time limit is called a lease. The computer recognizes the reply by its transaction ID and client information, but it still has to accept the offer.',
    details: [
      ['Source', server + ':67'],
      ['Destination', '255.255.255.255:68'],
      ['Offered address', address],
      ['Lease time', '8 hours'],
      ['Transaction ID', '0x3D72A601'],
    ],
  },
  {
    stage: 'Request', packet: 'DHCPREQUEST', from: 'client', delivery: 'Broadcast',
    summary: 'Select ' + address,
    title: 'Choose the offer',
    explanation: 'The computer requests 192.0.2.10 and names the server it chose. Broadcasting this choice lets any other DHCP servers know they can release their offers. The computer still uses 0.0.0.0.',
    details: [
      ['Source', '0.0.0.0:68'],
      ['Destination', '255.255.255.255:67'],
      ['Requested IP', address],
      ['Server identifier', server],
      ['Transaction ID', '0x3D72A601'],
    ],
  },
  {
    stage: 'ACK', packet: 'DHCPACK', from: 'server', delivery: 'Broadcast',
    summary: 'Lease for 8 hours',
    title: 'Confirm the lease',
    explanation: 'The server acknowledges the request. After checking that the address is free, the computer can use 192.0.2.10 for eight hours. It also learns which gateway to use for other networks and where to send DNS queries.',
    details: [
      ['Source', server + ':67'],
      ['Destination', '255.255.255.255:68'],
      ['Assigned address', address],
      ...lease,
    ],
  },
];

// RFC 2131 §4.4.5. At T1 the client sets ciaddr and sends directly to the server.
export const dhcpScenarios: Record<string, {label: string; steps: DhcpStep[]}> = {
  success: { label: 'New lease', steps: dhcpSteps },
  renew: {
    label: 'Renew a lease',
    steps: [
      {
        stage: 'Request', packet: 'DHCPREQUEST', from: 'client', delivery: 'Unicast',
        summary: 'Renew after 4 hours',
        title: 'Ask to keep the address',
        explanation: 'Four hours into its eight-hour lease, the computer asks the original server for more time. It already has an address, so it can send directly to 192.0.2.2. Sending to one destination is called unicast.',
        details: [
          ['Source', address + ':68'],
          ['Destination', server + ':67'],
          ['Transport', 'UDP'],
          ['Client IP', address],
          ['Time remaining', '4 hours'],
        ],
      },
      {
        stage: 'ACK', packet: 'DHCPACK', from: 'server', delivery: 'Unicast',
        summary: 'Renewed for 8 hours',
        title: 'Keep the address and restart the clock',
        explanation: 'The server confirms another eight hours for the same address. A renewal at hour four moves expiry to hour twelve. The computer can keep using its address throughout the exchange.',
        details: [
          ['Source', server + ':67'],
          ['Destination', address + ':68'],
          ['Renewed address', address],
          ['New lease', '8 hours'],
          ['New expiry', 'Hour 12'],
        ],
      },
    ],
  },
  timeout: {
    label: 'No offer',
    steps: [
      discover,
      {
        stage: 'Timeout', packet: 'Timeout', from: null, delivery: 'No reply', failure: true,
        summary: 'No offer received',
        title: 'No offer arrives',
        explanation: 'The computer waits, then tries discovery again. It has no lease to accept. Check the local connection, whether the DHCP service is running and whether the server has any free addresses.',
        details: [
          ['Last message sent', 'DHCPDISCOVER'],
          ['Offers received', '0'],
          ['Lease', 'None'],
          ['Next action', 'Retry discovery'],
        ],
      },
    ],
  },
};
