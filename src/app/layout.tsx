import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dev Agent Dashboard",
  description: "Transform dev logs into social media content",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="bg-dashboard-bg text-white antialiased">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
