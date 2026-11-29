import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bajo el Martillo",
  description: "bajoelmartillo-app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
