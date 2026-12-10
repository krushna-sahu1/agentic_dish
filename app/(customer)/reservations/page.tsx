import type { Metadata } from "next";
import { Accent, PageIntro } from "@/components/site/PageIntro";
import { ReservationsClient } from "@/components/site/ReservationsClient";
import { requireUser } from "@/lib/auth";
import { listMyReservations } from "@/lib/services/account";

export const metadata: Metadata = { title: "Reservations" };
export const dynamic = "force-dynamic";

export default async function ReservationsPage() {
  const user = await requireUser();
  const reservations = await listMyReservations(user.userId);
  return (
    <div className="mx-auto max-w-3xl pb-10 pt-10 sm:pt-14">
      <PageIntro eyebrow="Reservations" title={<>Book a <Accent>table.</Accent></>} description="Pick a time and party size, or ask our host to book it for you." />
      <ReservationsClient reservations={reservations} />
    </div>
  );
}
