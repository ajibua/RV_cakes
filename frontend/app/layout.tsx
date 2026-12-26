import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CartProvider } from "../components/CartContext";
import SiteShell from "../components/SiteShell";
import "./globals.css";

export const metadata: Metadata = {
  title: "RV Cakes & Pastries — Confectionery Kitchen & Baking Academy",
  description:
    "Bespoke celebration cakes, warm daily pastries, parfaits, drinks, and a hands-on baking & pastry training academy.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Gloock&family=Figtree:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <CartProvider>
          <SiteShell>{children}</SiteShell>
        </CartProvider>
      </body>
    </html>
  );
}
