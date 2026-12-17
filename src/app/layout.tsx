import type { Metadata } from "next";
import "./globals.css";
import { ProgressProvider } from "@/lib/progress/store";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "ArduinoLearn — Interactive Circuits & C++ From Zero to Master",
  description:
    "Learn Arduino electronics and programming from scratch with an interactive circuit simulator, 6-tier project tracks, and understanding-first mastery tests.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ProgressProvider>
          <AppShell>{children}</AppShell>
        </ProgressProvider>
      </body>
    </html>
  );
}
