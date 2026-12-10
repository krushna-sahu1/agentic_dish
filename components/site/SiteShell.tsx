import { getSettings, openStatus } from "@/lib/services/settings";
import { getMenu } from "@/lib/services/menu";
import { LazyCustomerChat } from "@/components/chat/LazyCustomerChat";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { SetupNotice } from "./SetupNotice";

/** Shared chrome for public, auth and customer pages: header, footer and the AI host. */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  let settings;
  // Dish names help the assistant match misheard voice input; a menu failure must not break the shell.
  const names = getMenu()
    .then((m) => m.items.map((i) => i.name))
    .catch(() => []);
  try {
    settings = await getSettings();
  } catch (e) {
    return <SetupNotice error={(e as Error).message} />;
  }
  const status = openStatus(settings);
  const isOpen = status.isOpen && settings.accepting_orders;
  const label = !settings.accepting_orders ? "Online orders paused" : status.label;
  const menuItemNames = await names;
  return (
    <>
      <Header statusLabel={label} isOpen={isOpen} />
      <main id="main" className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        {children}
      </main>
      <Footer settings={settings} />
      <LazyCustomerChat restaurantName={settings.name} isOpen={isOpen} statusLabel={label} menuItemNames={menuItemNames} />
    </>
  );
}
