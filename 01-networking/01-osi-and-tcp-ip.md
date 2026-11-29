# OSI and TCP/IP Models

## Brief explanation

The **Open Systems Interconnection (OSI) model** divides networking functions into seven layers. It gives engineers a shared vocabulary for discussing problems: physical signals, local delivery, IP routing, transport, and application communication. For example, a broken cable and an HTTP error call for different investigations. [Cloudflare's OSI introduction](https://www.cloudflare.com/learning/ddos/glossary/open-systems-interconnection-model-osi/)

**TCP/IP** describes the Internet protocol stack. The four-layer view groups functions into Application, Transport, Internet, and Link. A five-layer teaching view splits Link into Data link and Physical. The diagram shows a conceptual comparison; real protocols do not always fit neatly into one OSI layer. [RFC 1122, section 1.1.3](https://www.rfc-editor.org/rfc/rfc1122.html#section-1.1.3), [AWS's OSI and TCP/IP overview](https://aws.amazon.com/what-is/osi-model/)

For security interviews, use this vocabulary to explain where you would investigate a problem: connectivity, addressing, transport behavior, or application requests.

## Visual explanation

![Seven OSI layers grouped into four TCP/IP layers: Application covers OSI 7-5, Transport aligns with 4, Internet with 3, and Link covers 2-1.](./assets/osi-and-tcp-ip.png)

*Conceptual grouping of network functions. The lines compare the models; they do not show packet flow.*

[Open the editable SVG diagram](./assets/osi-and-tcp-ip.svg).

## Learning references

### Websites

- [Cloudflare: What is the OSI Model?](https://www.cloudflare.com/learning/ddos/glossary/open-systems-interconnection-model-osi/) - Start here for the seven layers and their use in troubleshooting.
- [AWS: What is the OSI Model?](https://aws.amazon.com/what-is/osi-model/) - Read the layer overview and the alternative five-layer TCP/IP teaching model.
- [RFC 1122: Internet Protocol Suite, section 1.1.3](https://www.rfc-editor.org/rfc/rfc1122.html#section-1.1.3) - Optional deeper reading for the four-layer Internet architecture.

### YouTube video

[How the TCP/IP Model Actually Works | CCNA Day 3](https://www.youtube.com/watch?v=yM-XNq9ADlI) by **Jeremy's IT Lab** explains layered networking, encapsulation, and the comparison with OSI. The video uses a five-layer TCP/IP view; the diagram above shows the four-layer grouping.

Useful chapters from the publisher's description:

- [14:43 - TCP/IP overview](https://www.youtube.com/watch?v=yM-XNq9ADlI&t=883s)
- [36:14 - OSI comparison](https://www.youtube.com/watch?v=yM-XNq9ADlI&t=2174s)

References checked: 2026-11-29.

[Back to Networking](./README.md)
