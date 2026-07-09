import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { RoleProvider } from "@/components/RoleProvider";
import { EnvironmentProvider } from "@/components/EnvironmentProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "FlagDeck — Feature flags & gradual rollouts",
  description:
    "Manage feature flags, gradual rollouts, and targeting rules across environments. Local-first, no external services.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body className="bg-base-950 text-ink-100 font-sans antialiased">
        <RoleProvider>
          <EnvironmentProvider>{children}</EnvironmentProvider>
        </RoleProvider>
      </body>
    </html>
  );
}
