import { BlockList, isIP } from "node:net";

const blocked4 = new BlockList();
for (const [net, bits] of [
  ["0.0.0.0", 8], // this network
  ["10.0.0.0", 8], // private
  ["100.64.0.0", 10], // carrier NAT, also used for some cloud metadata
  ["127.0.0.0", 8], // loopback
  ["169.254.0.0", 16], // link-local and cloud metadata
  ["172.16.0.0", 12], // private
  ["192.0.0.0", 24], // protocol assignments
  ["192.0.2.0", 24], // documentation
  ["192.31.196.0", 24], // AS112
  ["192.52.193.0", 24], // AMT
  ["192.88.99.0", 24], // old 6to4 relays
  ["192.168.0.0", 16], // private
  ["192.175.48.0", 24], // AS112
  ["198.18.0.0", 15], // benchmarking
  ["198.51.100.0", 24], // documentation
  ["203.0.113.0", 24], // documentation
  ["224.0.0.0", 4], // multicast
  ["240.0.0.0", 4], // reserved and broadcast
] as const)
  blocked4.addSubnet(net, bits, "ipv4");
// Public addresses that clouds use for their own internal services.
blocked4.addAddress("168.63.129.16", "ipv4");

/** Only 2000::/3 is public IPv6. Everything else is refused, then these parts of it too. */
const public6 = new BlockList();
public6.addSubnet("2000::", 3, "ipv6");
const blocked6 = new BlockList();
for (const [net, bits] of [
  ["2001::", 23], // protocol assignments, Teredo, ORCHID
  ["2001:db8::", 32], // documentation
  ["2002::", 16], // 6to4, can hide a private IPv4 address
  ["2620:4f:8000::", 48], // AS112
  ["3fff::", 20], // documentation
] as const)
  blocked6.addSubnet(net, bits, "ipv6");

/** True only for an address on the public internet. Anything unclear is refused. */
export function isPublicAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return !blocked4.check(address, "ipv4");
  // IPv4-mapped (::ffff:0:0/96), NAT64 (64:ff9b::/96) and zoned addresses are outside 2000::/3 or refused here.
  if (family === 6 && !address.includes("%")) return public6.check(address, "ipv6") && !blocked6.check(address, "ipv6");
  return false;
}
