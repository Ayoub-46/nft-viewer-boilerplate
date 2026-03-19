const GATEWAYS = [
  "http://127.0.0.1:8080/ipfs/",      // Local Kubo — fastest for dev
  "https://cloudflare-ipfs.com/ipfs/",
  "https://ipfs.io/ipfs/",
] as const;

export function resolveIpfsUrl(uri: string, gatewayIndex = 0): string {
  if (!uri) return "";
  if (uri.startsWith("http://") || uri.startsWith("https://")) return uri;
  if (uri.startsWith("ipfs://")) return `${GATEWAYS[gatewayIndex % GATEWAYS.length]}${uri.slice(7)}`;
  if (uri.startsWith("ipfs/"))   return `${GATEWAYS[gatewayIndex % GATEWAYS.length]}${uri.slice(5)}`;
  if (uri.startsWith("Qm") || uri.startsWith("baf")) return `${GATEWAYS[gatewayIndex % GATEWAYS.length]}${uri}`;
  return uri;
}

export interface NftMetadata {
  name: string;
  description?: string;
  image: string;
  image_url?: string;
  attributes?: { trait_type: string; value: string | number }[];
}

export async function fetchNftMetadata(tokenUri: string): Promise<NftMetadata> {
  // Handle on-chain base64 data URIs
  if (tokenUri.startsWith("data:application/json;base64,")) {
    return JSON.parse(atob(tokenUri.split(",")[1]));
  }
  if (tokenUri.startsWith("data:application/json,")) {
    return JSON.parse(decodeURIComponent(tokenUri.split(",")[1]));
  }

  const res = await fetch(resolveIpfsUrl(tokenUri));
  if (!res.ok) throw new Error(`Failed to fetch metadata: ${res.status}`);
  const metadata = await res.json() as NftMetadata;

  // Normalise image_url → image
  if (!metadata.image && metadata.image_url) metadata.image = metadata.image_url;
  return metadata;
}