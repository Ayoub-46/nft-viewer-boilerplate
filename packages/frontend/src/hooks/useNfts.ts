"use client";

import { useReadContract, useReadContracts } from "wagmi";
import { useQuery, useQueries } from "@tanstack/react-query";
import { MOCK_NFT_ABI, loadDeploymentConfig } from "@/lib/contracts";
import { fetchNftMetadata, resolveIpfsUrl, type NftMetadata } from "@/lib/ipfs";

export interface NftItem {
  tokenId: bigint;
  tokenUri: string;
  metadata: NftMetadata | null;
  imageUrl: string;
  name: string;
  isMetadataLoading: boolean;
  isMetadataError: boolean;
}

export interface UseNftsResult {
  nfts: NftItem[];
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => void;
}

export function useNfts(ownerAddress?: `0x${string}`): UseNftsResult {
  // Stage 1: deployment config
  const { data: config } = useQuery({
    queryKey: ["deployment-config"],
    queryFn: loadDeploymentConfig,
    staleTime: Infinity,
  });

  // Stage 2: token IDs
  const { data: tokenIds, isLoading, isError, error, refetch } = useReadContract({
    address: config?.MockNFT,
    abi: MOCK_NFT_ABI,
    functionName: "tokensOfOwner",
    args: ownerAddress ? [ownerAddress] : undefined,
    query: { enabled: !!ownerAddress && !!config?.MockNFT, staleTime: 30_000 },
  });

  // Stage 3: token URIs (batched)
  const { data: tokenUriResults } = useReadContracts({
    contracts: (tokenIds ?? []).map(tokenId => ({
      address: config?.MockNFT,
      abi: MOCK_NFT_ABI,
      functionName: "tokenURI" as const,
      args: [tokenId] as const,
    })),
    query: { enabled: !!tokenIds?.length, staleTime: 30_000 },
  });

  // Stage 4: metadata JSON (parallel, independent)
  const metadataQueries = useQueries({
    queries: (tokenIds ?? []).map((tokenId, index) => {
      const tokenUri = tokenUriResults?.[index]?.status === "success"
        ? tokenUriResults[index].result as string : null;
      return {
        queryKey: ["nft-metadata", config?.MockNFT, tokenId.toString()],
        queryFn: () => fetchNftMetadata(tokenUri!),
        enabled: !!tokenUri,
        staleTime: Infinity, // Metadata is immutable
        retry: 2,
      };
    }),
  });

  // Zip into NftItem[]
  const nfts = (tokenIds ?? []).map((tokenId, index) => {
    const tokenUri = tokenUriResults?.[index]?.status === "success"
      ? tokenUriResults[index].result as string : "";
    const metadata = metadataQueries[index]?.data ?? null;
    return {
      tokenId, tokenUri, metadata,
      imageUrl: metadata?.image ? resolveIpfsUrl(metadata.image) : "",
      name: metadata?.name ?? `NFT #${tokenId.toString()}`,
      isMetadataLoading: metadataQueries[index]?.isLoading ?? false,
      isMetadataError: metadataQueries[index]?.isError ?? false,
    };
  });

  return { nfts, isLoading, isError, error: error as Error | null, refetch };
}