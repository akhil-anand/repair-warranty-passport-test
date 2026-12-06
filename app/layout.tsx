import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Repair Passport",
  description: "Warranty coverage, product manuals, and repair history in one place.",
  icons: { icon: "/passport-icon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="top"><nav className="shell nav" aria-label="Main">
          <Link className="brand" href="/"><span className="mark" aria-hidden="true">✳</span> Repair Passport</Link>
          <Link className="button secondary" href="/dashboard">Owner dashboard</Link>
        </nav></header>
        {children}
        <footer className="shell footer"><span>Repair Passport</span><Link href="/passport/sample">Sample passport</Link></footer>
      </body>
    </html>
  );
}

