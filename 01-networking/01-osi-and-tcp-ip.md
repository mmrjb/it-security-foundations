# OSI and TCP/IP: how a web request travels

## Start with the problem

A **network** connects devices so they can exchange information. A **protocol** is a set of rules those devices follow: how to format a message, what its fields mean, and how to respond.

Imagine your browser asking a web server, "Send me the home page." A web server is software, running on a computer, that answers web requests. Getting those words across requires several different jobs:

- Express what page you want.
- Deliver the message to the web service running on the server.
- Identify the destination computer.
- Carry the data over an actual network connection.

A **layer** groups related jobs. Each layer uses the services of the one below it. This lets a web protocol request delivery without having to control the cable or electrical signals. OSI and TCP/IP are two ways of organizing these jobs. [OSI overview](https://www.cloudflare.com/learning/ddos/glossary/open-systems-interconnection-model-osi/), [Internet architecture](https://www.rfc-editor.org/rfc/rfc1122.html#section-1.1.3)

## Follow one page request

For this example, your computer and the server are on the **same local Ethernet network**, connected through a switch. Ethernet is a technology for carrying data over a local network. The server's addresses are already known, and a TCP connection is already established, so we can concentrate on what happens to the request.

We use plain **HTTP/1.1**, a web communication protocol. An HTTPS version would also use **Transport Layer Security (TLS)** to protect the communication with encryption. Address discovery and connection setup are separate steps we will study later. Digital data is represented using **bits**, 0s and 1s; eight bits make one **byte**. [HTTP/1.1 specification](https://www.rfc-editor.org/rfc/rfc9112.html)

### 1. HTTP expresses what the browser wants

**HTTP** means Hypertext Transfer Protocol. It gives the browser and web service a shared message format. A request beginning with `GET / HTTP/1.1` asks for the resource at `/`, commonly the site's home page; a complete request also contains other fields.

At this point, the message expresses **what is wanted**. HTTP relies on lower layers to carry it. [HTTP request format](https://www.rfc-editor.org/rfc/rfc9112.html#section-3)

### 2. TCP delivers bytes to the web service

A server can run many services. A **port** is a number that helps the operating system deliver network data to the correct service or application. Our example uses destination port **80**, the default for plain HTTP.

**Transmission Control Protocol (TCP)** carries the request's bytes. It numbers the data and receives delivery confirmations, called **acknowledgments**. This lets TCP put bytes back in order and resend missing data when needed. The receiving application gets an ordered stream of bytes. [TCP specification](https://www.rfc-editor.org/rfc/rfc9293.html#section-2.2)

### 3. IP identifies the sending and receiving computers

**Internet Protocol (IP)** adds source and destination IP addresses. An IP address identifies a network interface, such as a computer's Ethernet adapter; in this simple example, think of it as the computer's address.

IP allows data to be addressed to the server even when other networks lie between the computers. **Routers** forward IP packets between networks. Our two computers are on the same local network, so this particular request needs no router, but it still uses IP. [Internet layer](https://www.rfc-editor.org/rfc/rfc1122.html#section-1.1.3)

### 4. Ethernet carries it across the local network

Ethernet wraps the IP packet in a **frame**, the unit of data used for local Ethernet delivery. A frame includes source and destination **Media Access Control (MAC) addresses**, which identify network adapters on the local link. It also includes an end check used to detect transmission errors.

The switch reads the frame's destination MAC address and forwards it toward the server. The cable carries the frame's bits as signals. The switch is forwarding the frame; it is not reading the HTTP request to decide which page the browser wants. [Ethernet and local forwarding](https://www.cisco.com/c/en/us/support/docs/lan-switching/ethernet/12006-chapter22.html)

### 5. The server works back through those jobs

At the server, Ethernet processing checks the frame and passes the carried IP packet upward. IP processing checks its information and passes the TCP data upward. TCP reconstructs the ordered bytes and delivers them to the web service. The web service can then understand the HTTP request and prepare a response.

The response makes the corresponding journey back, with the server now acting as the sender. [Layered communication](https://www.rfc-editor.org/rfc/rfc1122.html#section-1.1.3)

## Why the message gains extra information

A **header** is control or delivery information placed before the data it carries. Adding these layers of information is called **encapsulation**. The original request is carried inside the TCP data; that is carried inside an IP packet; the packet is carried inside an Ethernet frame. The receiving side interprets and removes the delivery information as it passes the data upward.

The image follows a small request using simplified fields. Real messages may span multiple packets, and a real Ethernet frame also has a trailer, an end check after the carried data. [TCP segmentation](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.7), [Ethernet framing](https://www.rfc-editor.org/rfc/rfc1122.html#section-2.3.3)

![A browser's page request gains TCP service information, IP computer addresses, and Ethernet local-delivery information. It travels through a switch to the server, which processes those layers in reverse to deliver the request to the web service.](./assets/web-request-journey.png)

*Follow the purple request through the added delivery information and the server's reverse processing. The step numbers describe this example, not OSI layer numbers.*

[Open the editable request-journey diagram](./assets/web-request-journey.svg).

## Where the seven OSI layers fit

**Open Systems Interconnection (OSI)** is a reference model: a way to describe networking responsibilities. It is not software that you install or a requirement to build seven separate programs.

Read the following table as seven jobs that help communication happen:

| Layer | Job in plain English | Connection to the example |
| --- | --- | --- |
| **7 - Application** | Define the network service and the messages used to request it. | HTTP expresses a request for a web page. |
| **6 - Presentation** | Handle data representation, such as encoding, compression, or encryption functions. | Both ends must agree which text characters the bytes represent. |
| **5 - Session** | Coordinate a dialogue, including its progress and synchronization. | Tracking an agreed checkpoint in a long dialogue is an example. Our page request needs no separate Session program; a TCP connection is not the same thing as this OSI responsibility. |
| **4 - Transport** | Provide communication between applications, with delivery behavior defined by the protocol. | TCP uses ports, ordering, and retransmission. |
| **3 - Network** | Address and forward data between networks. | IP identifies the source and destination; routers are needed when crossing networks. |
| **2 - Data link** | Deliver frames across a local link. | Ethernet uses MAC addresses and frames. |
| **1 - Physical** | Carry bits as physical signals. | Signals travel through the Ethernet cable. |

The upper-layer jobs are often combined in applications and libraries. A real protocol can span responsibilities, so this model is a guide to understanding and discussion rather than an exact software blueprint. [OSI layers](https://aws.amazon.com/what-is/osi-model/), [OSI in troubleshooting](https://www.cloudflare.com/learning/ddos/glossary/open-systems-interconnection-model-osi/)

## How TCP/IP organizes the same work

**TCP/IP** names the Internet protocol family and the architecture used to describe it. In the common **four-layer view**, the jobs are grouped as:

- **Application:** application messages and related data or conversation handling.
- **Transport:** communication between application endpoints, using protocols such as TCP.
- **Internet:** IP addressing and delivery across networks.
- **Link:** local-network delivery and the underlying connection.

A **five-layer teaching view** splits the Link group into Data link and Physical. This explains why some resources show four TCP/IP layers while your video shows five. The conceptual grouping of OSI's upper three layers into TCP/IP Application is useful for learning; exact responsibilities depend on the implementation. [Four-layer architecture](https://www.rfc-editor.org/rfc/rfc1122.html#section-1.1.3), [Five-layer teaching view](https://aws.amazon.com/what-is/osi-model/)

![Seven OSI layers shown with the job and example for each, alongside the four TCP/IP groups. The upper three OSI groups are conceptually combined in Application, Transport corresponds to layer 4, Internet to layer 3, and Link combines local delivery and physical transmission.](./assets/osi-and-tcp-ip.png)

[Open the editable layer-comparison diagram](./assets/osi-and-tcp-ip.svg).

## Use the idea in troubleshooting

Suppose the page does not open. The layer vocabulary helps you choose checks: a disconnected cable points to the physical connection; an incorrect destination IP calls for addressing checks; an unavailable port calls for service and connectivity checks. If the server returns **HTTP 404**, an HTTP response has reached you saying the requested resource was not found, so the request path and server handling deserve attention.

These are investigation starting points, not proof that every fault belongs to exactly one layer. The useful habit is to ask **which job is failing**, then collect evidence. [Layer-based troubleshooting](https://www.cloudflare.com/learning/ddos/glossary/open-systems-interconnection-model-osi/)

## Learning references

### Start here

- [Cloudflare: What is the OSI Model?](https://www.cloudflare.com/learning/ddos/glossary/open-systems-interconnection-model-osi/) - An approachable explanation of the seven-layer vocabulary and troubleshooting.
- [AWS: What is the OSI Model?](https://aws.amazon.com/what-is/osi-model/) - Another explanation of the jobs and the five-layer TCP/IP teaching view.
- [Cisco: How Does a Switch Work?](https://www.cisco.com/site/us/en/learn/topics/small-business/network-switch-how.html) - How local devices communicate through a switch.

### YouTube video

[How the TCP/IP Model Actually Works | CCNA Day 3](https://www.youtube.com/watch?v=yM-XNq9ADlI) by **Jeremy's IT Lab** explains layered networking and how delivery information is added and removed.

Start with the full explanation if you are relearning the subject. Useful chapters from the publisher's description:

- [7:08 - Why use layers?](https://www.youtube.com/watch?v=yM-XNq9ADlI&t=428s)
- [14:43 - TCP/IP overview](https://www.youtube.com/watch?v=yM-XNq9ADlI&t=883s)
- [27:48 - Adding and removing delivery information](https://www.youtube.com/watch?v=yM-XNq9ADlI&t=1668s)
- [36:14 - OSI comparison](https://www.youtube.com/watch?v=yM-XNq9ADlI&t=2174s)

### Optional primary sources

- [RFC 1122, section 1.1.3](https://www.rfc-editor.org/rfc/rfc1122.html#section-1.1.3) - Internet architecture and its layers.
- [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293.html) - TCP behavior, headers, and segmentation.
- [RFC 9112](https://www.rfc-editor.org/rfc/rfc9112.html) - HTTP/1.1 messages and connection handling.

References checked: 2026-11-29. The video details are checked from indexed publisher metadata and its chapter list.

[Back to Networking](./README.md)
