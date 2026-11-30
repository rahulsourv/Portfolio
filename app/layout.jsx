import { Syne, Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";
import { THEME_INIT_SCRIPT } from "@/lib/theme-script";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  weight: ["400", "500", "600", "700", "800"],
});
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
const instrument = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-instrument",
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata = {
  title: "Rahul Sourv — Full-Stack Developer",
  description:
    "Portfolio of Rahul Sourv, a full-stack developer from Kolkata shipping web apps end to end with React, Next.js, Node.js, Express, MongoDB and MySQL.",
  openGraph: {
    title: "Rahul Sourv — Full-Stack Developer",
    description: "Web apps shipped end to end: React and Next.js interfaces, Node and Express APIs, MongoDB and MySQL.",
    type: "website",
  },
};

export const viewport = {
  themeColor: "#050814",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${geist.variable} ${geistMono.variable} ${instrument.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* apply a saved light theme before first paint (dark is the default) */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <SmoothScroll>{children}</SmoothScroll>
        <Cursor />
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
