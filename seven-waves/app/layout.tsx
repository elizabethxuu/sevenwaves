import type { Metadata } from "next";
import "./globals.css";
import { Nav, Footer } from "./components/Chrome";
import { RevealObserver } from "./components/Reveal";
import { siteUrl } from "../lib/store";
import { Analytics } from "@vercel/analytics/next";
import { serif, sans } from "./fonts";

const description =
  "Seven Waves is a free AI vision board MCP server. Turn seven New Year's wishes into a living vision board, then track your goals all year with reflections and monthly check-ins.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "Seven Waves · AI vision board MCP server", template: "%s" },
  description,
  applicationName: "Seven Waves",
  keywords: [
    "vision board MCP",
    "AI vision board",
    "goal tracking MCP",
    "annual intentions",
    "MCP server",
    "Model Context Protocol",
    "New Year's resolutions",
    "Claude",
  ],
  authors: [{ name: "Elizabeth Xu", url: "https://github.com/elizabethxuu" }],
  creator: "Elizabeth Xu",
  openGraph: { type: "website", siteName: "Seven Waves", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <Nav />
        {children}
        <Footer />
        <RevealObserver />
        <Analytics />
      </body>
    </html>
  );
}
