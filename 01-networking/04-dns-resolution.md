# DNS resolution: how a browser finds a server

## What happens before the first connection?

You type `https://example.com/learn` into a browser. The browser has a name, `example.com`, and a page to request, `/learn`. To start a new connection, your computer needs a destination Internet Protocol (IP) address. The **Domain Name System (DNS)** lets it ask for a piece of information called a **record** by name.

For this lookup, the browser needs an IPv4 address, so it asks for an **A record**. An **AAAA record** holds an IPv6 address. The path `/learn` stays with the browser until it sends the web request. You would ask the same DNS question for `https://example.com/about`. [Cloudflare’s guide to DNS](https://www.cloudflare.com/learning/dns/what-is-dns/) explains the roles of the servers involved.

We’ll use the same example as the [protocol lab](https://mmrjb.github.io/it-security-foundations/). We assume one A record, no aliases and no saved answer. The addresses below are [reserved for examples](https://www.rfc-editor.org/rfc/rfc5737.html). The real address for `example.com` can differ.

## Follow a lookup with an empty cache

A **cache** is temporary storage for answers you can reuse. Your computer checks for a usable local answer. If it finds none, it can send a question to a **recursive resolver**, a service that finds a final answer on its behalf. For this example the resolver has no useful cached records or referrals either.

1. **Your computer asks the resolver.** The computer at `192.0.2.10` asks the resolver at `192.0.2.53` for the A record of `example.com`.
2. **The resolver asks a root server.** DNS names form a hierarchy. Starting at the top, the root server directs the resolver to the servers for `.com`. That direction to another set of servers is called a **referral**.
3. **The resolver follows the referral.** A server for the `.com` top-level domain (TLD) points to the name servers responsible for `example.com`.
4. **An authoritative server gives the answer.** It publishes records for this part of DNS. Here it returns the A record `203.0.113.80` with a lifetime of 300 seconds.
5. **The resolver replies to your computer.** It can save the answer for later requests. Your browser can now start a connection to `203.0.113.80`. In the lab, the next message is the first step of a TCP connection to port 443.

![The computer asks its resolver for example.com. The resolver follows referrals from the root and .com servers, receives 203.0.113.80 from an authoritative server and replies to the computer.](./assets/dns-resolution.png)

*Follow the resolver between the servers. The computer only needs to ask its resolver in this example.*

[Open the lookup diagram as SVG](./assets/dns-resolution.svg).

A **recursive** query asks a server to finish the job. The resolver’s own sequence of questions is **iterative** because it follows referrals until it gets the answer. The [DNS terminology guide](https://www.rfc-editor.org/rfc/rfc9499.html#section-6) describes these roles.

## Read the answer and its lifetime

Here is a simplified answer in DNS record notation.

```text
example.com.   300   IN   A   203.0.113.80
```

| Field | What it means |
| --- | --- |
| `example.com.` | The complete DNS name. The final dot represents the root. |
| `300` | Time to live (TTL) in seconds. A cache can normally reuse this record for up to five minutes. |
| `IN` | The Internet class of records. |
| `A` | An IPv4 address record. |
| `203.0.113.80` | The address returned in our example. |

After **120 seconds**, another device asks the same resolver for the same record. The resolver still has a valid answer. It can return it with **180 seconds** remaining because `300 − 120 = 180`. A cache hit does not start a fresh five-minute lifetime.

![An answer enters the cache with 300 seconds to live. After 120 seconds it has 180 seconds left. Once the lifetime ends, the next request needs a fresh answer.](./assets/dns-cache.png)

*The clock starts when the resolver stores this answer. Each later request sees the remaining lifetime.*

[Open the cache diagram as SVG](./assets/dns-cache.svg).

At 300 seconds the copy expires. In this example, the next request causes a fresh lookup. The resolver may still know which authoritative server to ask, so it may skip the root and TLD steps. The new answer could contain the same address. [DNS record fields and caching](https://www.rfc-editor.org/rfc/rfc1035.html#section-3.2.1)

## Diagnose a site that will not open

First establish whether the computer obtained a usable address. Then look for the earliest failure in the connection.

| What you observe | What it tells you | What to check next |
| --- | --- | --- |
| `NXDOMAIN` | DNS reports that the requested name does not exist. | Check spelling and whether this name was created in DNS. |
| Name exists but has no A record | This is a no-data answer for IPv4. There could be an AAAA record. | Confirm which record type the application needs. |
| `SERVFAIL` | The resolver could not complete the lookup. | Check the resolver’s health and its ability to get an answer. |
| A valid A record, then a certificate error | The browser reached a server and started Transport Layer Security (TLS). | Check the returned address, certificate name, expiration date and device clock. |

A timeout means no answer arrived in time. It does not tell you which DNS response code the server would have sent. See [DNS response codes](https://www.rfc-editor.org/rfc/rfc1035.html#section-4.1.1) and [negative answers](https://www.rfc-editor.org/rfc/rfc2308.html#section-2).

**Try it in the lab.** Select **DNS failure**, then play the exchange. Watch for the last message. Switch to **Expired certificate** and repeat. Which scenario reaches TCP? Only the second one gets an address and proceeds to a connection.

## Learning references

- [What is DNS?](https://www.cloudflare.com/learning/dns/what-is-dns/) is a visual introduction to the roles of the resolver, root, TLD and authoritative servers.
- [DNS Explained – Domain Name System – Cisco CCNA 200-301](https://www.youtube.com/watch?v=FsGUi5pXpLk) by **CertBros** follows a cache miss through the DNS hierarchy using a website as the example.
- [RFC 1035, section 3.4.1](https://www.rfc-editor.org/rfc/rfc1035.html#section-3.4.1) describes the A record. [RFC 3596, section 2](https://www.rfc-editor.org/rfc/rfc3596.html#section-2) covers the IPv6 equivalent.

References checked 19 December 2026.

[Previous: Practical IPv4 subnetting](./03-practical-ipv4-subnetting.md) | [Back to Networking](./README.md)
