import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ScriptMaster",
  description: "Deploy and manage your scripts with ease",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ro">
      <body className="antialiased">{children}</body>
    </html>
  );
}
