import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EPT UPY – Integrated English Proficiency Test Management System",
  description: "Platform Resmi English Proficiency Test Pusat Bahasa Universitas PGRI Yogyakarta",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
