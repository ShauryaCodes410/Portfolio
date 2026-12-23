import type { Metadata, Viewport } from "next";
import { Dancing_Script, Inter, Manrope, Newsreader, Silkscreen, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import "./archive.css";
import "./island-board.css";

/** Long-form content outside the archive panels. */
const note = Dancing_Script({ subsets: ["latin"], weight: "500", variable: "--font-note" });

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

/** HUD: interaction prompts and island controls. */
const manrope = Manrope({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

/** Editorial headings in the Royal Archive panels. */
const newsreader = Newsreader({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

/** Clean body + UI type inside the Royal Archive panels. */
const sourceSans = Source_Sans_3({
  variable: "--font-archive",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

/** Tiny RPG accents only: seals and rare decorative marks. Never body text. */
const silkscreen = Silkscreen({
  variable: "--font-pixel",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "Shaurya — Island Portfolio",
  description:
    "A playable pixel-art island portfolio by Shaurya, a Software Engineering student at DTU.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#12345c",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${note.variable} ${inter.variable} ${manrope.variable} ${newsreader.variable} ${sourceSans.variable} ${silkscreen.variable} h-full antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
