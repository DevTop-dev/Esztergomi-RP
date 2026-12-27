import type { Metadata, Viewport } from "next";
import { Effects, Footer, Header, Intro } from "@/components/site/Chrome";
import { site } from "@/content/site";
import { inviteUrl } from "@/lib/discord";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.title} | Emergency Hamburg RP`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { type: "website", locale: "hu_HU", siteName: site.name },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#050607" };
// A meghívó futásidőben is módosítható újraépítés nélkül.
export const revalidate = 60;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const invite = await inviteUrl();
  return (
    <html lang="hu">
      <body>
        <Intro />
        <a href="#tartalom" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[110] focus:rounded focus:bg-bone focus:px-4 focus:py-2 focus:text-void">Ugrás a tartalomra</a>
        <Effects>
          <Header invite={invite} />
          <main id="tartalom">{children}</main>
          <Footer invite={invite} />
        </Effects>
      </body>
    </html>
  );
}
