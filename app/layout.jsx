import { Syne, Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";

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
  title: "Rahul Sourv — Frontend Developer",
  description:
    "Portfolio of Rahul Sourv, a frontend-focused web developer from Kolkata building responsive, motion-rich experiences with React, Tailwind CSS and modern tooling.",
  openGraph: {
    title: "Rahul Sourv — Frontend Developer",
    description: "Responsive, motion-rich web experiences built with React, Tailwind and modern tooling.",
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
      <body suppressHydrationWarning>
        <SmoothScroll>{children}</SmoothScroll>
        <Cursor />
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
