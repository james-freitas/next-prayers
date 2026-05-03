import type { Metadata } from "next";
import { Lora } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/components/session-provider";

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Prayers — Registro de Orações",
  description: "Registre e acompanhe suas orações por pessoas queridas.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={lora.variable}>
      <body className="min-h-screen bg-stone-50 text-stone-900 antialiased">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
