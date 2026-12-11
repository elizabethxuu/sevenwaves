import type { Metadata } from "next";
import "./globals.css";
import { Nav, Footer } from "./components/Chrome";
import { RevealObserver } from "./components/Reveal";
import { siteUrl } from "../lib/store";
import { Analytics } from "@vercel/analytics/next";

const description =
  "A remote MCP server that turns seven New Year's wishes into a living vision board, art directed by your AI, with check-ins all year.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "Seven Waves · A vision board MCP server", template: "%s" },
  description,
  applicationName: "Seven Waves",
  keywords: ["MCP", "Model Context Protocol", "MCP server", "Claude", "vision board", "New Year's", "goals", "AI"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Seven Waves",
    title: "Seven Waves · Seven waves. Seven wishes.",
    description,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: "Seven Waves · A vision board MCP server", description },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&family=Inter:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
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
