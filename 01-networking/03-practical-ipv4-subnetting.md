# Practical IPv4 subnetting: split one network into smaller subnets

## Start with a real address-planning problem

You have the address block **`192.168.1.0/24`** and want four smaller networks, each supporting about 50 end devices. How can one block become four networks without their addresses overlapping?

**Subnetting** divides an address block into smaller blocks by extending its network prefix. A prefix is the beginning of an IP address that identifies its network. In slash notation, `/24` means the first 24 of IPv4's 32 bits form that prefix; the remaining eight bits identify interfaces within it.

The new subnets stay inside the original block. They let you organize addressing and plan routing or security rules around smaller ranges. The address plan must still be implemented in your network equipment. [Prefix-based addressing](https://aws.amazon.com/what-is/cidr/), [Subnetting principles](https://www.cisco.com/c/en/us/support/docs/ip/routing-information-protocol-rip/13790-8.html)

## Understand what changes when the prefix grows

A **bit** can be 0 or 1. Each additional bit doubles the number of combinations: two bits have four combinations, and six bits have 64.

For an IPv4 prefix of length `p`, the number of host bits is `32 - p`. Those host bits give `2^(32 - p)` total addresses. For the conventional Ethernet subnets in this lesson, the network and broadcast addresses are set aside, leaving two fewer ordinary interface addresses.

| Prefix | Subnet mask | Host bits | Total addresses per subnet | Usual host addresses | Equal subnets inside one /24 |
| --- | --- | --- | --- | --- | --- |
| `/24` | `255.255.255.0` | 8 | 256 | 254 | 1 |
| `/25` | `255.255.255.128` | 7 | 128 | 126 | 2 |
| `/26` | `255.255.255.192` | 6 | 64 | 62 | 4 |
| `/27` | `255.255.255.224` | 5 | 32 | 30 | 8 |

A larger prefix number means more bits are fixed for the network and fewer remain for hosts, producing a smaller subnet. These counts assume ordinary broadcast subnets; `/31` links, `/32` host routes, and provider reservations need separate treatment. [Host and subnet quantities](https://www.cisco.com/c/en/us/support/docs/ip/routing-information-protocol-rip/13790-8.html)

## Worked example: turn one /24 into four /26s

### 1. Use two more bits to distinguish the four networks

The original `/24` has eight host bits. Moving two of them into the network prefix gives **`/26`**. This is often called **borrowing two bits**.

Those two address bits can be **00, 01, 10, or 11**: four combinations, so four subnets. Six host bits remain in each subnet, giving `2^6 = 64` addresses.

The first 24 bits still identify the original `192.168.1` block. The next two bits distinguish its four smaller networks. [How subnet bits work](https://www.cisco.com/c/en/us/support/docs/ip/routing-information-protocol-rip/13790-8.html)

### 2. Build the new mask

A mask uses 1s for prefix bits and 0s for host bits. The first three octets remain `255.255.255`. In the last octet:

- Two prefix bits are 1s.
- Six host bits are 0s.
- The result is **`11000000`**, whose decimal value is `128 + 64 = 192`.

The complete mask is therefore **`255.255.255.192`**.

### 3. Find the subnet boundaries

Each subnet occupies 64 consecutive addresses. Starting at last-octet value 0, add 64 for each new block:

**0, 64, 128, 192**

The next start would be 256, beyond the last octet's maximum value of 255, so the four blocks exactly fill the original `/24`.

| Subnet | Network address | First usual host | Last usual host | Broadcast address |
| --- | --- | --- | --- | --- |
| `192.168.1.0/26` | `192.168.1.0` | `192.168.1.1` | `192.168.1.62` | `192.168.1.63` |
| `192.168.1.64/26` | `192.168.1.64` | `192.168.1.65` | `192.168.1.126` | `192.168.1.127` |
| `192.168.1.128/26` | `192.168.1.128` | `192.168.1.129` | `192.168.1.190` | `192.168.1.191` |
| `192.168.1.192/26` | `192.168.1.192` | `192.168.1.193` | `192.168.1.254` | `192.168.1.255` |

The **network address** names the subnet; the **broadcast address** addresses all hosts on its local broadcast network. In each block, the first address is the network address and the last is the broadcast address.

An address's role depends on the prefix. `192.168.1.64` could be a host address in the original `/24`; with the new `/26` boundary, it is a network address instead.

Each subnet has **62 usual host addresses**, including any address assigned to a router interface. Four such subnets provide 248 ordinary interface addresses in total. More subnet boundaries mean more addresses reserved for network and broadcast roles.

![One 192.168.1.0/24 block divided into four consecutive /26 blocks starting at 0, 64, 128, and 192 in the last octet. Each block contains 64 addresses, with 62 usual host addresses between its network and broadcast addresses.](./assets/subnetting-four-networks.png)

[Open the editable four-subnet diagram](./assets/subnetting-four-networks.svg).

## Find the subnet containing a particular address

Consider **`192.168.1.70/26`**. The `/26` mask tells you that each block in this example spans 64 addresses.

1. The block starting at `.0` ends at `.63`; 70 is outside it.
2. The block starting at `.64` ends at `.127`; 70 is inside it.
3. The network is therefore **`192.168.1.64/26`**.
4. Its broadcast address is **`192.168.1.127`**, and its usual host range is **`192.168.1.65-192.168.1.126`**.

The binary method gives the same result. Decimal 70 is `01000110`. Keep its first two bits and clear the last six host bits: `01000000`, which is decimal 64.

| Address using /26 | Subnet | Relationship to 192.168.1.70/26 |
| --- | --- | --- |
| `192.168.1.70` | `192.168.1.64/26` | The example interface itself. |
| `192.168.1.100` | `192.168.1.64/26` | Same subnet. |
| `192.168.1.130` | `192.168.1.128/26` | Different subnet. |

All three addresses share `192.168.1`, but that is only 24 matching bits. A `/26` requires 26 matching prefix bits. Comparing only the first three octets would give the wrong answer.

![The address 192.168.1.70/26 belongs to the block from 192.168.1.64 through 192.168.1.127. Its two selected subnet bits produce network value 64. Address 100 belongs to the same block, while address 130 belongs to the next block.](./assets/subnetting-find-network.png)

[Open the editable subnet-membership diagram](./assets/subnetting-find-network.svg).

## Choose a subnet size for the devices you need

Our requirement is **50 end devices plus one gateway interface**, so we need **51 ordinary interface addresses**.

A `/27` has only 30 usual host addresses and cannot meet that requirement. A `/26` has 62, so it fits and leaves 11 ordinary addresses for growth or other infrastructure. The gateway consumes one of the 62; it is not an extra address outside the host range.

Cloud platforms can reserve additional addresses. For example, ordinary AWS VPC IPv4 subnets reserve the first four and last address, rather than just the conventional two. Check the platform's rules before turning total addresses into an instance-capacity estimate. [AWS subnet reservations](https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html#subnet-sizing-ipv4)

## Connect the calculation to a working network

These tables describe an **address plan**. Drawing four ranges does not create four separate local networks or enforce a firewall policy. Implementing the plan involves correct interface prefixes, physical or logical network separation, routing, and appropriate security rules.

For an ordinary host using the simple routing setup from lesson two, `192.168.1.70/26` treats `.100` as local and `.130` as off-link, requiring a router. The configured gateway must be reachable within the host's local subnet.

Different masks on neighboring devices can make them disagree about which destinations are local. When troubleshooting, check the address **and its actual prefix**. Splitting networks into different sizes and combining route ranges are later topics; first become comfortable with these equal-size boundaries.

## Learning references

### Websites

- [Cisco: Understand Host and Subnet Quantities](https://www.cisco.com/c/en/us/support/docs/ip/routing-information-protocol-rip/13790-8.html) - Subnet masks, borrowing bits, and host counts. Focus on the prefix calculations; its address-class sections provide historical context.
- [AWS: What is CIDR?](https://aws.amazon.com/what-is/cidr/) - How prefix lengths describe address blocks.
- [AWS VPC: Subnet CIDR blocks](https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html) - A real example of splitting an address block, plus platform-specific address reservations.

### YouTube video

[Free CCNA: Subnetting, Part 1, Day 13](https://www.youtube.com/watch?v=bQ8sdpGQu8c) by **Jeremy's IT Lab** introduces CIDR, address capacity, and a subnetting scenario.

Useful chapters from the publisher's description:

- [9:19 - CIDR introduction](https://www.youtube.com/watch?v=bQ8sdpGQu8c&t=559s)
- [12:01 - Usable address counts](https://www.youtube.com/watch?v=bQ8sdpGQu8c&t=721s)
- [22:27 - Subnetting scenario](https://www.youtube.com/watch?v=bQ8sdpGQu8c&t=1347s)

Use actual prefixes for current configuration; the video's earlier address-class discussion is historical background.

References checked: 2026-11-29. Video details and chapter timestamps are verified from indexed publisher metadata.

[Previous: IPv4 addresses, masks, and gateways](./02-ipv4-addressing-and-gateways.md) | [Back to Networking](./README.md)
