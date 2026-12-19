export interface Question {
  prompt: string;
  choices: string[];
  correct: number;
  explanation: string;
}

export const questionBank: Record<string, Question[]> = {
  '01-osi-and-tcp-ip': [
    {
      prompt: 'A browser sends GET / HTTP/1.1. Which part selects the resource it wants?',
      choices: ['GET', '/', 'HTTP/1.1'],
      correct: 1,
      explanation: 'The slash is the path to the site’s root, often its home page. GET is the method and HTTP/1.1 is the protocol version.',
    },
    {
      prompt: 'A server runs several services on one IP address. Which field helps direct a plain HTTP request to the service listening on port 80?',
      choices: ['Destination MAC address', 'Source IP address', 'TCP destination port'],
      correct: 2,
      explanation: 'The browser connects to TCP port 80 by default for plain HTTP. The server uses the port to identify the listening service.',
    },
    {
      prompt: 'Parts of a web request arrive out of order. Which protocol puts the bytes back in order for the web service?',
      choices: ['TCP', 'IP', 'Ethernet'],
      correct: 0,
      explanation: 'TCP uses sequence numbers to track byte positions. Acknowledgments help the sender detect missing data and retransmit it.',
    },
    {
      prompt: 'A router forwards a packet toward a server on another network. Which address guides its route choice?',
      choices: ['Source MAC address', 'Destination IP address', 'TCP destination port'],
      correct: 1,
      explanation: 'The router looks up the destination IP in its routing table. Forwarding between networks is an OSI layer 3 responsibility.',
    },
    {
      prompt: 'An Ethernet switch has learned the server’s location. What does it look up to forward a frame to that server?',
      choices: ['The destination MAC address', 'The destination IP address', 'The requested HTTP path'],
      correct: 0,
      explanation: 'A layer 2 switch uses the destination MAC address to select an outgoing port on the local network.',
    },
    {
      prompt: 'A small HTTP request fits in one TCP segment. Which order describes the enclosing units from innermost to outermost?',
      choices: [
        'IP packet, TCP segment, Ethernet frame',
        'Ethernet frame, IP packet, TCP segment',
        'TCP segment, IP packet, Ethernet frame',
      ],
      correct: 2,
      explanation: 'TCP carries the HTTP bytes. IP wraps the TCP segment in a packet, and Ethernet wraps that packet in a frame for the local link.',
    },
    {
      prompt: 'Two applications must agree on how bytes represent text. Which OSI layer describes this job?',
      choices: ['Session', 'Presentation', 'Transport'],
      correct: 1,
      explanation: 'The Presentation layer covers data representation, including character encoding. Applications and libraries often handle this work.',
    },
    {
      prompt: 'Which group in the four-layer TCP/IP model splits into Data link and Physical in the five-layer teaching model?',
      choices: ['Link', 'Internet', 'Application'],
      correct: 0,
      explanation: 'The Link group covers both local frame delivery and the physical connection. The five-layer model describes those tasks separately.',
    },
    {
      prompt: 'A loose cable interrupts the electrical signals between a computer and a switch. Which OSI layer should you check first?',
      choices: ['Layer 3, Network', 'Layer 2, Data link', 'Layer 1, Physical'],
      correct: 2,
      explanation: 'The Physical layer carries bits as signals. Restoring the cable connection is the first step before checking frames or IP addresses.',
    },
    {
      prompt: 'A browser receives HTTP 404 for /guide. What should you check first?',
      choices: ['The Ethernet cable', 'The requested path and server routes', 'The client’s TCP sequence numbers'],
      correct: 1,
      explanation: 'An HTTP response reached the browser. The server reported that it could not find the resource, so check the path and how the server handles it.',
    },
  ],
  '02-ipv4-addressing-and-gateways': [
    {
      prompt: 'Which address contains a number too large for an IPv4 octet?',
      choices: ['192.168.10.256', '192.168.255.10', '192.168.0.200'],
      correct: 0,
      explanation: 'Each octet uses eight bits, giving 256 possible values from 0 through 255. The value 256 falls outside that range.',
    },
    {
      prompt: 'What does /24 mean in 192.168.1.10/24?',
      choices: ['24 bits identify the host', 'The subnet supports 24 hosts', '24 bits identify the network prefix'],
      correct: 2,
      explanation: 'IPv4 uses 32 bits. A /24 prefix leaves eight host bits and corresponds to the mask 255.255.255.0.',
    },
    {
      prompt: 'What is the configured subnet for 192.168.18.92 with mask 255.255.255.0?',
      choices: ['192.168.0.0/24', '192.168.18.0/24', '192.168.92.0/24'],
      correct: 1,
      explanation: 'The mask keeps the first three octets and clears the final one. The configured subnet is therefore 192.168.18.0/24.',
    },
    {
      prompt: 'Which address can you assign to a laptop on a conventional 192.168.4.0/24 subnet if all host addresses are free?',
      choices: ['192.168.4.254', '192.168.4.255', '192.168.4.0'],
      correct: 0,
      explanation: 'The network address is .0 and the broadcast address is .255. Ordinary interface addresses run from .1 through .254.',
    },
    {
      prompt: 'A conventional Ethernet /24 has one gateway interface and no other reservations. How many addresses remain for end devices?',
      choices: ['254', '253', '255'],
      correct: 1,
      explanation: 'Start with 256 addresses. Set aside the network and broadcast addresses, then subtract one more for the gateway. That leaves 253.',
    },
    {
      prompt: 'A PC at 192.168.1.10/24 sends data to 192.168.1.20 on the same Ethernet subnet. Whose MAC address goes in the frame’s destination field?',
      choices: ['The switch’s', 'The default gateway’s', 'The peer’s at 192.168.1.20'],
      correct: 2,
      explanation: 'Both addresses share the 192.168.1.0/24 prefix. The PC sends the frame directly to its peer through the switch.',
    },
    {
      prompt: 'A PC at 192.168.1.10/24 reaches 192.168.2.20 through gateway 192.168.1.1. What are the first frame’s destination MAC and the packet’s destination IP?',
      choices: [
        'Gateway’s MAC and 192.168.2.20',
        'Gateway’s MAC and 192.168.1.1',
        'Server’s MAC and 192.168.2.20',
      ],
      correct: 0,
      explanation: 'The gateway receives the first Ethernet frame because the server is off-link. The IP packet inside still names the remote server as its destination.',
    },
    {
      prompt: 'A router forwards a packet onto the server’s Ethernet subnet without translating addresses. Which destination field changes for the new link?',
      choices: ['The destination IP address', 'The TCP destination port', 'The destination MAC address'],
      correct: 2,
      explanation: 'The router creates a new frame addressed to the server’s MAC. The destination IP and service port still identify the same endpoint.',
    },
    {
      prompt: 'Your computer knows the next hop’s IPv4 address but needs its local MAC address. Which protocol can discover it?',
      choices: ['TCP', 'ARP', 'HTTP'],
      correct: 1,
      explanation: 'ARP resolves an IPv4 address on the local link to a MAC address. For a remote destination, the next hop is usually a router.',
    },
    {
      prompt: 'A PC reaches local peers but loses access to every other subnet after a settings change. It has only a connected route and a default route. What should you check first?',
      choices: ['The default gateway address', 'The browser’s home page path', 'The local switch’s power cable'],
      correct: 0,
      explanation: 'The connected route handles local peers. A wrong default gateway can interrupt traffic to every destination that relies on the default route.',
    },
  ],
  '03-practical-ipv4-subnetting': [
    {
      prompt: 'You need four equal subnets from one /24. What prefix should each subnet use?',
      choices: ['/25', '/27', '/26'],
      correct: 2,
      explanation: 'Two additional prefix bits give four combinations. Adding those two bits to 24 gives a /26 prefix for each subnet.',
    },
    {
      prompt: 'Which subnet mask matches /26?',
      choices: ['255.255.255.128', '255.255.255.192', '255.255.255.224'],
      correct: 1,
      explanation: 'After the first 24 bits, the final octet has two leading ones. Binary 11000000 equals 128 + 64, or 192.',
    },
    {
      prompt: 'How many total IPv4 addresses does a /27 contain, including network and broadcast addresses?',
      choices: ['32', '30', '64'],
      correct: 0,
      explanation: 'A /27 leaves 32 − 27 = 5 host bits. Five bits give 2⁵ = 32 total addresses, of which 30 are ordinary host addresses on Ethernet.',
    },
    {
      prompt: 'Which final octets mark the starts of the four /26 subnets inside 192.168.1.0/24?',
      choices: ['0, 32, 64, 96', '1, 65, 129, 193', '0, 64, 128, 192'],
      correct: 2,
      explanation: 'Each /26 has six host bits and spans 64 addresses. Start at zero and add 64 for each new network boundary.',
    },
    {
      prompt: 'Which /26 subnet contains 192.168.1.70?',
      choices: ['192.168.1.0/26', '192.168.1.64/26', '192.168.1.128/26'],
      correct: 1,
      explanation: 'The first block ends at .63. The next covers .64 through .127, so .70 belongs to 192.168.1.64/26.',
    },
    {
      prompt: 'What is the broadcast address of 192.168.1.128/26?',
      choices: ['192.168.1.191', '192.168.1.190', '192.168.1.192'],
      correct: 0,
      explanation: 'The next block starts at 128 + 64 = 192. The preceding address, .191, is the broadcast address. The last ordinary host is .190.',
    },
    {
      prompt: 'Which pair of interfaces shares a /26 subnet?',
      choices: [
        '192.168.1.62 and 192.168.1.65',
        '192.168.1.70 and 192.168.1.100',
        '192.168.1.126 and 192.168.1.130',
      ],
      correct: 1,
      explanation: 'The block from .64 through .127 includes both .70 and .100. The other pairs cross a boundary at .64 or .128.',
    },
    {
      prompt: 'A conventional Ethernet /26 has 50 end devices and one gateway. How many ordinary addresses remain free?',
      choices: ['13', '12', '11'],
      correct: 2,
      explanation: 'The block has 64 addresses. Removing the network and broadcast leaves 62. Subtract 50 devices and one gateway to get 11.',
    },
    {
      prompt: 'A PC uses 192.168.1.64/24. What happens to that address when the network is divided into /26 blocks?',
      choices: ['It becomes a network address', 'It stays an ordinary host address', 'It becomes a broadcast address'],
      correct: 0,
      explanation: 'The second /26 starts at .64. The PC needs a new address from .65 through .126 to stay in that block.',
    },
    {
      prompt: 'A team draws four /26 ranges and wants to restrict traffic between them. What still needs to happen?',
      choices: [
        'Assign each gateway the first host address',
        'Configure separate networks, routing and access rules',
        'Set every host to the original /24 mask',
      ],
      correct: 1,
      explanation: 'Address ranges define the plan. The network configuration creates the boundaries, and routing and firewall rules control which traffic can cross them.',
    },
  ],
  '04-dns-resolution': [
    {
      prompt: 'A browser opens https://example.com/learn. Which name goes into the DNS query for the site’s IPv4 address?',
      choices: ['example.com', 'https://example.com', 'example.com/learn'],
      correct: 0,
      explanation: 'DNS looks up the host name. The browser uses https to choose how to connect and sends /learn later in the HTTP request.',
    },
    {
      prompt: 'The site has an IPv6 address. Which record type would you request to look it up?',
      choices: ['A', 'AAAA', 'MX'],
      correct: 1,
      explanation: 'An AAAA record stores an IPv6 address. An A record stores an IPv4 address. MX records point to mail servers.',
    },
    {
      prompt: 'Your computer has no saved address for example.com. Which server does it ask to complete the lookup on its behalf?',
      choices: ['A root server', 'A .com server', 'Its recursive resolver'],
      correct: 2,
      explanation: 'Your computer sends a recursive query. The resolver can follow referrals and return the final answer.',
    },
    {
      prompt: 'With an empty cache, the resolver asks a root server about example.com. What does the root server provide?',
      choices: ['A referral to the .com servers', 'The web server’s certificate', 'The final A record for example.com'],
      correct: 0,
      explanation: 'The root points to servers for the top-level domain. The .com servers can then direct the resolver to the servers for example.com.',
    },
    {
      prompt: 'Which server publishes the example.com A record that the resolver needs?',
      choices: ['A root server', 'An authoritative server for example.com', 'The web browser’s default gateway'],
      correct: 1,
      explanation: 'The authoritative server supplies the record for its zone. The resolver can cache a copy of that answer.',
    },
    {
      prompt: 'A resolver caches an A record with a TTL of 300 seconds. A second device asks for it 120 seconds later. How much time is left?',
      choices: ['300 seconds', '120 seconds', '180 seconds'],
      correct: 2,
      explanation: 'The remaining lifetime is 300 − 120 = 180 seconds. A cache hit does not restart the clock.',
    },
    {
      prompt: 'A cached A record expires, but the resolver still has a valid referral and the server’s address. What can it do on the next request?',
      choices: ['Ask the authoritative server for a fresh answer', 'Restart the expired record’s TTL locally', 'Report that the domain no longer exists'],
      correct: 0,
      explanation: 'A valid referral lets the resolver skip earlier steps. A new lookup may return the same IP address.',
    },
    {
      prompt: 'A DNS reply contains NXDOMAIN. What does that response say about the requested name?',
      choices: ['The resolver timed out', 'The name does not exist', 'The name has only an IPv6 address'],
      correct: 1,
      explanation: 'NXDOMAIN reports a missing name. Start by checking the spelling and whether the name was created in DNS.',
    },
    {
      prompt: 'The name exists, but the DNS answer has no A record. What could still let a computer with IPv6 reach this site?',
      choices: ['An AAAA record for the name', 'A longer TTL on the missing record', 'A different page path on the same host'],
      correct: 0,
      explanation: 'A name can have an IPv6 address even when it has no IPv4 address. Query for an AAAA record to check.',
    },
    {
      prompt: 'A DNS query times out. Which conclusion does that observation support?',
      choices: ['The resolver sent SERVFAIL', 'The name is missing from DNS', 'No reply arrived before the deadline'],
      correct: 2,
      explanation: 'A timeout provides no DNS response code. Both SERVFAIL and NXDOMAIN require a reply.',
    },
  ],
  lab: [
    {
      prompt: 'In the DNS failure scenario, the resolver returns SERVFAIL and the browser has no saved address. Why does the lab stop there?',
      choices: ['The certificate has expired', 'There is no destination IP for the TCP connection', 'The web server rejected GET'],
      correct: 1,
      explanation: 'The resolver could not finish the lookup. Without a server address the browser cannot send the first TCP SYN.',
    },
    {
      prompt: 'The lab shows a TCP SYN from 192.0.2.10:51000 to 203.0.113.80:443. Which port is the HTTPS service listening on?',
      choices: ['51000', '53', '443'],
      correct: 2,
      explanation: 'The SYN goes to port 443 on the server. Port 51000 belongs to the client for this connection.',
    },
    {
      prompt: 'The client sends a SYN with sequence number 1000 and no data. Which acknowledgment number comes back in the SYN-ACK?',
      choices: ['1001', '1000', '4001'],
      correct: 0,
      explanation: 'The SYN uses one sequence number. The server acknowledges it by indicating that it expects 1001 next from the client.',
    },
    {
      prompt: 'After connecting over TCP, which message does the browser use to offer TLS versions and name the site?',
      choices: ['ServerHello', 'ClientHello', 'Finished'],
      correct: 1,
      explanation: 'ClientHello starts the TLS handshake in the lab. The server then chooses compatible settings.',
    },
    {
      prompt: 'The lab shows GET / in packet details. Why can you read the request even though the connection uses HTTPS?',
      choices: ['GET always travels in clear text', 'TCP removes encryption at each router', 'The lab shows the decrypted HTTP message'],
      correct: 2,
      explanation: 'The lab displays what the browser sends before encryption. TLS protects the HTTP message as it travels over the network.',
    },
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
  ],
  dhcp: [
    {
      prompt: 'A laptop joins the network with no IPv4 lease. Which message does it send to find a DHCP server?',
      choices: ['DHCPDISCOVER', 'DHCPOFFER', 'DHCPACK'],
      correct: 0,
      explanation: 'The client broadcasts DHCPDISCOVER so a server on the local network can offer an address and settings.',
    },
    {
      prompt: 'Why does the first DHCPDISCOVER travel from 0.0.0.0 to 255.255.255.255?',
      choices: ['The lease has already expired', 'The client has no address yet and is looking for a server', 'The client is checking its DNS settings'],
      correct: 1,
      explanation: 'The client uses 0.0.0.0 as its source before it has an address. The broadcast destination reaches the local network.',
    },
    {
      prompt: 'Which UDP ports carry the first DHCPDISCOVER from the laptop to the server?',
      choices: ['From 67 to 68', 'From 68 to 53', 'From 68 to 67'],
      correct: 2,
      explanation: 'A DHCPv4 client uses UDP port 68 and sends to server port 67. Replies on this network travel from 67 back to 68.',
    },
    {
      prompt: 'The server offers 192.0.2.10. What does the laptop send to select that offer?',
      choices: ['DHCPREQUEST', 'DHCPACK', 'DHCPOFFER'],
      correct: 0,
      explanation: 'The client broadcasts DHCPREQUEST with the address it wants and the server it selected. It waits for confirmation before using the address.',
    },
    {
      prompt: 'Which message confirms that the DHCP server has granted the laptop a lease?',
      choices: ['DHCPOFFER', 'DHCPACK', 'DHCPDISCOVER'],
      correct: 1,
      explanation: 'The offer proposes an address. DHCPACK confirms the lease and supplies the settings the client can use.',
    },
    {
      prompt: 'Why does the client broadcast DHCPREQUEST when it selects an offer, even though it knows which server it wants?',
      choices: ['To resolve the server’s DNS name', 'To ask every server for a separate lease', 'To let any other DHCP servers know which offer it chose'],
      correct: 2,
      explanation: 'The request identifies the chosen server. Other servers that offered an address can return it to their available pool.',
    },
    {
      prompt: 'The lab assigns 192.0.2.10/24 with gateway 192.0.2.1 and DNS resolver 192.0.2.53. Which device forwards traffic to other networks?',
      choices: ['The resolver at 192.0.2.53', 'The gateway at 192.0.2.1', 'The DHCP server at 192.0.2.2'],
      correct: 1,
      explanation: 'The default gateway forwards traffic beyond the local subnet. DHCP supplies its address along with the subnet mask and DNS settings.',
    },
    {
      prompt: 'The laptop broadcasts DHCPDISCOVER and times out without an offer. What should you check first?',
      choices: ['Whether the DHCP server is reachable and has free addresses', 'Whether the DNS resolver knows example.com', 'Whether the web server’s certificate is current'],
      correct: 0,
      explanation: 'The client has no offer to select. Check whether a server is reachable and has addresses available. The timeout alone cannot identify the cause.',
    },
    {
      prompt: 'An eight-hour lease starts at 08:00. With the default renewal timer, around what time does the client first try to renew?',
      choices: ['10:00', '16:00', '12:00'],
      correct: 2,
      explanation: 'The first renewal timer normally runs for half the lease. Four hours after 08:00 is 12:00, leaving time to retry before expiry.',
    },
    {
      prompt: 'The laptop still holds its lease for 192.0.2.10. Where does it send the first renewal request in this lab?',
      choices: ['Directly to the DHCP server at 192.0.2.2', 'To the broadcast address 255.255.255.255', 'To the DNS resolver at 192.0.2.53'],
      correct: 0,
      explanation: 'The client knows which server granted the lease and has a valid address. It sends a unicast DHCPREQUEST directly to that server.',
    },
  ],
};
