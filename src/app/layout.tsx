import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Moviqo - Movie Recommendations",
  description: "Discover movies you'll love",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="https://fav.farm/🍿" />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
