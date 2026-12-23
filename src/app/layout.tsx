import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { FenetreCookies } from "@/components/cookies";

import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "NexaMind AI", template: "%s — NexaMind AI" },
  description: "La mémoire de NexaWorks, au même endroit.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${inter.variable} antialiased`}>
      <body>
        {children}
        <FenetreCookies />
      </body>
    </html>
  );
}
