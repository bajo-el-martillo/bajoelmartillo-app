import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-inter", display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-grotesk", display: "swap" });

export const metadata: Metadata = {
  title: "Bajo el Martillo · Calendario de remates de Chile",
  description: "Calendario de remates de Chile: encuentra remates en sala y online, por región y por fecha.",
  openGraph: {
    title: "Bajo el Martillo · Calendario de remates de Chile",
    description: "Todos los remates de Chile en un solo lugar: por región, por fecha y por formato.",
    type: "website",
  },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Bajo el Martillo" },
  icons: { icon: "/icon-512.png", apple: "/icon-512.png" },
};

export const viewport: Viewport = {
  themeColor: "#14213D",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${inter.variable} ${grotesk.variable}`}>
      <body>{children}</body>
    </html>
  );
}
