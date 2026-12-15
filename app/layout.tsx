import "./globals.css";
import "@/components/navigation.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import { Header } from "@/components/chrome";
import { Footer } from "@/components/shared";
import { PrivacyControls } from "@/components/privacy";
import { brand } from "@/lib/config";
import { tools } from "@/lib/registry";
const searchItems = tools.map(({ name, path, category }) => ({
  name,
  path,
  category,
}));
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
        <Header items={searchItems} />
        <main id="content">{children}</main>
        <Footer />
        <PrivacyControls />
      </body>
    </html>
  );
}
