import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { WhatsAppFab } from "@/components/site/whatsapp-fab";
import { getSite } from "@/lib/api";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { settings } = await getSite();
  return (
    <>
      <a href="#main" className="sr-only z-[70] rounded-full bg-primary px-5 py-3 font-bold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <SiteHeader settings={settings} />
      <main id="main">{children}</main>
      <SiteFooter settings={settings} />
      <WhatsAppFab number={settings.whatsappNumber} />
    </>
  );
}
