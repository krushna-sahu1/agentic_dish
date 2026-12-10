import type { Metadata } from "next";
import Link from "next/link";
import { Heart } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { DishCard } from "@/components/site/DishCard";
import { Accent, PageIntro } from "@/components/site/PageIntro";
import { toCardItem } from "@/components/site/to-card";
import { requireUser } from "@/lib/auth";
import { favoriteIds } from "@/lib/services/account";
import { getMenu } from "@/lib/services/menu";

export const metadata: Metadata = { title: "Favourites" };
export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const user = await requireUser();
  const [ids, menu] = await Promise.all([favoriteIds(user.userId), getMenu()]);
  const items = ids.map((id) => menu.byId.get(id)).filter((i) => !!i);
  return (
    <div className="pb-10 pt-10 sm:pt-14">
      <PageIntro eyebrow={`${items.length} saved`} title={<>Your <Accent>favourites.</Accent></>} />
      {items.length === 0 ? (
        <EmptyState icon={Heart} title="Nothing saved yet" description="Tap the heart on any dish to keep it here." className="py-16">
          <Link href="/menu" className={buttonVariants()}>
            Browse the menu
          </Link>
        </EmptyState>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((i) => (
            <DishCard key={i!.id} item={toCardItem(i!)} />
          ))}
        </div>
      )}
    </div>
  );
}
