import type { Metadata } from "next";
import { Web3Providers } from "@/components/Web3Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "NFT Viewer",
  description: "View your NFT collection on-chain",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-gray-950 text-gray-100 antialiased">
        <Web3Providers>{children}</Web3Providers>
      </body>
    </html>
  );
}