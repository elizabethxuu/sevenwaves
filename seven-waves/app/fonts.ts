import localFont from "next/font/local";

// Self-hosted copies of Cormorant Garamond and Inter (SIL Open Font License),
// subset to Latin. Same faces the site used from Google Fonts, without the
// render-blocking request.
export const serif = localFont({
  src: [
    { path: "./fonts/corm.woff2", style: "normal", weight: "300 500" },
    { path: "./fonts/corm-it.woff2", style: "italic", weight: "300 500" },
  ],
  variable: "--font-serif",
  display: "swap",
});

export const sans = localFont({
  src: [{ path: "./fonts/inter.woff2", style: "normal", weight: "300 600" }],
  variable: "--font-sans",
  display: "swap",
});
