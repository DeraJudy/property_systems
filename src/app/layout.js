import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import StorageLinkGuard from "@/components/StorageLinkGuard";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "Regwell",
  description: "Management and Compliance Portal",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        suppressHydrationWarning
        className={`${fraunces.variable} ${inter.variable} ${jetbrains.variable} antialiased`}
      >
        <StorageLinkGuard />
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
