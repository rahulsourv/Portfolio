import { Archivo, Geist_Mono } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";
import { THEME_INIT_SCRIPT } from "@/lib/theme-script";

// one family for headings and text (its width axis gives the wide display cut), one mono
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", axes: ["wdth"] });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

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
  themeColor: "#0e0c0a",
  viewportFit: "cover",
  colorScheme: "dark light",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${geistMono.variable}`}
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
