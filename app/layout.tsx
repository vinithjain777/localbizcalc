import "./globals.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import { Header } from "@/components/chrome";
import { Footer } from "@/components/shared";
import { PrivacyControls } from "@/components/privacy";
import { brand } from "@/lib/config";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        data-clarity-mask="True"
        style={{ "--blue": brand.primary } as React.CSSProperties}
        suppressHydrationWarning
      >
        <a className="skip" href="#content">
          Skip to content
        </a>
        <Header />
        <main id="content">{children}</main>
        <Footer />
        <PrivacyControls />
      </body>
    </html>
  );
}
