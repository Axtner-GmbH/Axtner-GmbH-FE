import { BackToTop } from "@/components/layout/BackToTop";
import { Leitung } from "@/components/home/leitung/Leitung";
import { SideContactBar, SkipLink, TopBar } from "@/components/layout/Chrome";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileDock } from "@/components/layout/MobileDock";
import { SiteSearch } from "@/components/search/SiteSearch";
import { Cursor } from "@/components/motion/Cursor";
import { Entrances } from "@/components/motion/Entrances";
import { PageCurtain } from "@/components/motion/PageCurtain";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { legalNav } from "@/content/settings";
import { getNavigation, getSettings } from "@/lib/data";

/** Header, footer and global helpers of the website (used by the (site) layout and the global 404 page). */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const [settings, nav] = await Promise.all([getSettings(), getNavigation()]);
  return (
    <>
      <SkipLink />
      <TopBar settings={settings} />
      <Header nav={nav} settings={settings} />
      <main id="inhalt" tabIndex={-1} className="outline-none">
        <Leitung>{children}</Leitung>
      </main>
      <Footer settings={settings} legal={legalNav} nav={nav} />
      {/* room for the mobile dock, so it never covers the last footer line */}
      <div aria-hidden className="h-[calc(3.75rem+env(safe-area-inset-bottom))] bg-kalk md:hidden" />
      <SideContactBar settings={settings} />
      <MobileDock phoneHref={settings.phoneHref} phone={settings.phone} />
      <SiteSearch />
      <BackToTop />
      <SmoothScroll />
      {/* scroll-triggered entrances on every page ([data-anim], [data-stagger] and the automatic pass) */}
      <Entrances />
      <Cursor />
      <PageCurtain />
    </>
  );
}
