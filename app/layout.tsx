import type { Metadata } from "next";
import "./globals.css";
import { SiteNav } from "@/components/site-nav";

export const metadata: Metadata = {
  title: "World Cup Forecast Lab",
  description:
    "AI-style World Cup prediction platform with Poisson forecasting, explainability, simulation, and market probability comparison."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans">
        <div className="mx-auto min-h-screen max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
          <SiteNav />
          {children}
        </div>
      </body>
    </html>
  );
}
