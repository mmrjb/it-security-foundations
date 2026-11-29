# IPv4 addressing: IP addresses, subnet masks, and default gateways

## Start with the decision your computer must make

In the first lesson, IP gave a packet its destination address. Now imagine your computer sending data to two other computers: one on its own local network and one on a different network. How does it choose where to send the packet first?

Three settings work together:

| Setting | Question it answers | Our computer's setting |
| --- | --- | --- |
| **IPv4 address** | Which network interface is this? | `192.168.1.10` |
| **Subnet mask** | Which part of the address identifies the local subnet? | `255.255.255.0`, also written `/24` |
| **Default gateway** | Which local router takes traffic to other networks in our example? | `192.168.1.1` |

A **network interface** is a connection to a network, such as an Ethernet adapter. A **subnet** is an IP address range whose members share a network prefix. The settings let the computer distinguish local destinations from destinations that need routing. [Addressing basics](https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/tcpip-addressing-and-subnetting#subnet-mask), [Local and remote delivery](https://www.rfc-editor.org/rfc/rfc1122.html#section-3.3.1.1)

## What an IPv4 address means

**Internet Protocol version 4 (IPv4)** uses 32-bit addresses. A bit is a binary digit, either 0 or 1. We usually display the address as four decimal numbers separated by dots: `192.168.1.10`. Each number represents eight bits, an **octet**, so each can range from **0 to 255**.

An address has a **network portion**, shared by members of a subnet, and a **host portion**, which distinguishes their interfaces within that subnet. The address alone does not tell you where the boundary is; you also need the mask or prefix length. Two computers on the same subnet must not be configured with the same address.

Our examples use private addresses from `192.168.0.0/16`, a range reserved for use inside private networks. "Remote" below means another subnet; the other computer can still be inside your organization. [IPv4 structure](https://aws.amazon.com/what-is/cidr/), [Private address allocation](https://www.rfc-editor.org/rfc/rfc1918.html#section-3)

## What the subnet mask and /24 do

A **subnet mask** marks the network portion with binary 1s and the host portion with binary 0s. For our mask:

| Mask octet | Binary value | Meaning in this example |
| --- | --- | --- |
| First `255` | `11111111` | First eight bits belong to the network prefix. |
| Second `255` | `11111111` | Next eight bits also belong to the prefix. |
| Third `255` | `11111111` | Next eight bits also belong to the prefix. |
| Final `0` | `00000000` | Last eight bits distinguish hosts. |

That is **24 prefix bits and 8 host bits**. Writing `192.168.1.10/24` communicates the address and prefix length together. The slash notation is commonly called **CIDR notation**, from Classless Inter-Domain Routing.

With this particular mask, the first three octets identify the network prefix: `192.168.1`. Clearing the host bits gives the **network address** `192.168.1.0`; adding `/24` names the whole subnet: `192.168.1.0/24`.

Matching the first three octets works here because the prefix is `/24`. Other prefix lengths place the boundary elsewhere, sometimes inside an octet. `/24` means 24 network bits, not 24 computers. [Masks and prefix lengths](https://aws.amazon.com/what-is/cidr/), [Mask example](https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/tcpip-addressing-and-subnetting#subnet-mask)

![The address 192.168.1.10/24 has 24 network-prefix bits and 8 host bits. The equivalent mask is 255.255.255.0, and clearing the final eight bits produces network 192.168.1.0/24.](./assets/ipv4-address-and-mask.png)

[Open the editable address-and-mask diagram](./assets/ipv4-address-and-mask.svg).

## Which addresses are available in this /24?

The eight host bits have 256 possible combinations, so `192.168.1.0/24` contains **256 addresses**:

| Address or range | Role in this conventional /24 |
| --- | --- |
| `192.168.1.0` | Network address identifying the subnet. |
| `192.168.1.1` through `192.168.1.254` | 254 ordinary interface addresses. The router uses one of these too. |
| `192.168.1.255` | Broadcast address, used to address all hosts on this local subnet. |

Our gateway happens to use `.1`; that is a configuration choice, not a rule requiring every router to end in `.1`. These address roles describe this normal Ethernet `/24`; special cases such as `/31` links and `/32` host routes are separate topics. [Network and broadcast addresses](https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/tcpip-addressing-and-subnetting#subnetting)

## Follow the local and remote examples

Use this simple layout:

| Device or interface | Address | Default gateway |
| --- | --- | --- |
| Your computer, on local network 1 | `192.168.1.10/24` | `192.168.1.1` |
| Local peer, on network 1 | `192.168.1.20/24` | `192.168.1.1` |
| Router's network-1 interface | `192.168.1.1/24` | Not needed for these two connected networks. |
| Router's network-2 interface | `192.168.2.1/24` | Not needed for these two connected networks. |
| Remote server, on network 2 | `192.168.2.20/24` | `192.168.2.1` |

A **router** forwards packets between networks. This router has an interface in each subnet. Switches provide the local Ethernet connections.

For clarity, each computer has one network interface and only a connected-subnet route plus a default route. There are no extra static or VPN routes, and the router does not translate the IP addresses. A **route** is an instruction about where traffic for a destination range should go; a default route is the fallback when no more specific route matches. [Gateway selection](https://www.rfc-editor.org/rfc/rfc1122.html#section-3.3.1.2)

### Destination 1: the local peer, 192.168.1.20

Your computer applies its mask to its own address and the destination:

| Comparison | Network address after applying /24 |
| --- | --- |
| Your computer: `192.168.1.10` | `192.168.1.0` |
| Local peer: `192.168.1.20` | `192.168.1.0` |
| Remote server: `192.168.2.20` | `192.168.2.0` |

The peer's network matches your computer's network. It is **on-link**, meaning reachable through the local connection without an intervening router.

Your computer sends an Ethernet frame toward the peer's **MAC address**, the local-network address of its adapter. The switch forwards that frame within network 1. The default gateway does not carry this exchange. [Local/remote decision](https://www.rfc-editor.org/rfc/rfc1122.html#section-3.3.1.1)

### Destination 2: the remote server, 192.168.2.20

The server's network does not match. In our simple setup, your computer therefore uses its default gateway:

1. It creates a packet addressed to **`192.168.2.20`**, the server.
2. It places that packet in an Ethernet frame addressed to the **gateway's local MAC address**.
3. The switch delivers the frame to the router's `192.168.1.1` interface.
4. The router reads the packet's destination and forwards it through its `192.168.2.1` interface, using a new Ethernet frame for network 2.
5. The server receives the packet. Its reply uses gateway `192.168.2.1` to reach your computer's subnet.

The packet's destination IP stays **`192.168.2.20`** throughout this example. The gateway is the next delivery step, not a replacement destination. The Ethernet destination changes for each local link. **Address Resolution Protocol (ARP)** can discover the local MAC address associated with the chosen next-hop IPv4 address; we will study that process separately. [IP delivery and ARP](https://www.rfc-editor.org/rfc/rfc1122.html#section-2.3.2), [Gateway behavior](https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/tcpip-addressing-and-subnetting#default-gateways)

![A computer at 192.168.1.10/24 sends locally to 192.168.1.20 through its switch. To reach server 192.168.2.20 on another subnet, it sends the packet through default gateway 192.168.1.1; the router forwards it through interface 192.168.2.1. The server remains the IP destination.](./assets/ipv4-local-or-gateway.png)

[Open the editable local-or-gateway diagram](./assets/ipv4-local-or-gateway.svg).

## What this explains in troubleshooting and security

An incorrect mask can make a computer choose the wrong delivery path. An incorrect default gateway can leave local communication working while communication to other subnets fails.

Correct addresses still require working links, appropriate forwarding, a return path, and permission through relevant security controls. Being in different subnets does not by itself guarantee isolation; routing and firewall policy determine which communication is allowed.

This foundation helps you read firewall address ranges and cloud routes, and investigate why a host can reach one destination but not another. Calculating new subnet sizes comes in the next topic.

## Learning references

### Websites

- [Microsoft: addressing and subnetting basics](https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/tcpip-addressing-and-subnetting) - Focus on **Subnet mask** and **Default gateways** for the local/remote decision.
- [AWS: What is CIDR?](https://aws.amazon.com/what-is/cidr/) - Prefix lengths and the modern classless addressing model.
- [RFC 1122, section 3.3.1](https://www.rfc-editor.org/rfc/rfc1122.html#section-3.3.1) - Optional primary-source detail on next-hop selection.
- [RFC 1918, section 3](https://www.rfc-editor.org/rfc/rfc1918.html#section-3) - The private address ranges used by examples like this one.

### YouTube video

[Free CCNA: IPv4 Addressing, Part 1, Day 7](https://www.youtube.com/watch?v=3ROdsfEUuhs) by **Jeremy's IT Lab** teaches IPv4 notation, network and host portions, and subnet masks.

Useful chapters from the publisher's description:

- [7:06 - IPv4 address introduction](https://www.youtube.com/watch?v=3ROdsfEUuhs&t=426s)
- [20:05 - Network and host portions](https://www.youtube.com/watch?v=3ROdsfEUuhs&t=1205s)
- [30:09 - Subnet masks](https://www.youtube.com/watch?v=3ROdsfEUuhs&t=1809s)

The video and Microsoft article also discuss historical address classes. For current configuration, use the actual subnet mask or CIDR prefix; the first octet alone does not determine the subnet.

References checked: 2026-11-29. Video details are verified from indexed publisher metadata and its chapter list.

[Previous: OSI and TCP/IP](./01-osi-and-tcp-ip.md) | [Back to Networking](./README.md)
