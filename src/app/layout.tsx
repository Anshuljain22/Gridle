import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0c0c0e",
};

export const metadata: Metadata = {
  title: "GRIDLE — The Formula 1 guessing game · Seven laps to pole",
  description:
    "Gridle is a daily Formula 1 guessing game. Find the mystery driver, constructor or circuit in seven laps — with livery themes, shift lights, a wind tunnel and more.",
  keywords: [
    "F1 Wordle",
    "Formula 1 game",
    "F1 trivia",
    "Guess the driver",
    "F1 circuit quiz",
    "Motorsport Wordle",
    "F1 constructor",
  ],
  authors: [{ name: "F1 Gridle Team" }],
  openGraph: {
    title: "GRIDLE — The Formula 1 guessing game · Seven laps to pole",
    description:
      "Gridle is a daily Formula 1 guessing game. Find the mystery driver, constructor or circuit in seven laps — with livery themes, shift lights, a wind tunnel and more.",
    type: "website",
    siteName: "GRIDLE",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
