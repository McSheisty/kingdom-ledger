import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kingdom Ledger | The Calradian trade desk",
  description: "An interactive trading companion for Mount & Blade II: Bannerlord. Record market prices, compare towns, and estimate gross trading profit.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
