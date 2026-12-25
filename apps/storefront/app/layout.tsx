import "./globals.css";
import "./atelier.css";
import "./interior.css";
import "./header.css";
import "./editorial-v2.css";
import { StoreHeader } from "../components/store-header";
import type { ReactNode } from "react";
import { AuthProvider } from "../components/auth-provider";
import { CartProvider } from "../components/cart-provider";
import { WishlistProvider } from "../components/wishlist-provider";

export const metadata = {
  title: "Eshop | Thoughtful pieces for home",
  description: "Explore everyday home goods, window fittings and carefully chosen details. Find the right size, finish and material for your space.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <CartProvider restoreOnMount={false}>
          <AuthProvider>
            <WishlistProvider><StoreHeader />{children}</WishlistProvider>
          </AuthProvider>
        </CartProvider>
      </body>
    </html>
  );
}
