import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Formulir Pengiriman",
  description: "Kirim nama beserta file PPT atau teks.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
