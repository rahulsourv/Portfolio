import { Archivo, Jersey_10 } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Snowfall from "@/components/pixel/Snowfall";
import { THEME_INIT_SCRIPT } from "@/lib/theme-script";

// pixel type for headings and controls, Archivo for anything you actually read
const pixel = Jersey_10({ weight: "400", subsets: ["latin"], variable: "--font-jersey" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo" });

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
  themeColor: "#58b6ee",
  viewportFit: "cover",
  colorScheme: "light dark",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${pixel.variable} ${archivo.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <SmoothScroll>{children}</SmoothScroll>
        <Snowfall />
      </body>
    </html>
  );
}
