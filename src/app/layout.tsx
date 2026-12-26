import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/i18n/language-provider";

export const metadata: Metadata = {
  title: "BHAI BHAI",
  description: "A community platform for real-world tasks and shared achievements.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
