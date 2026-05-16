import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "3D Dice Roller",
  description: "Roll two fair six-sided dice with a synchronized 3D animation."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
