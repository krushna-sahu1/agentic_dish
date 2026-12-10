// Session-aware CTAs: never prerender.
export const dynamic = "force-dynamic";

/**
 * The home page sells the product to restaurant owners. It brings its own nav
 * and footer, so it does not use the restaurant SiteShell (no customer chat).
 */
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return <main id="main">{children}</main>;
}
