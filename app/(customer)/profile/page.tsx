import type { Metadata } from "next";
import { Accent, PageIntro } from "@/components/site/PageIntro";
import { ProfileForm } from "@/components/site/ProfileForm";
import { AddressForm } from "@/components/site/AddressForm";
import { DeleteAddressButton } from "@/components/site/DeleteAddressButton";
import { requireUser } from "@/lib/auth";
import { getProfile, listAddresses } from "@/lib/services/account";
import { OfferEmailsToggle } from "@/components/site/OfferEmailsToggle";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Profile" };
export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await requireUser();
  const [profile, addresses, unsub] = await Promise.all([
    getProfile(user.userId),
    listAddresses(user.userId),
    user.email
      ? createAdminClient()
          .from("email_unsubscribes")
          .select("email")
          .eq("email", user.email.toLowerCase())
          .maybeSingle()
      : null,
  ]);
  return (
    <div className="pb-10 pt-10 sm:pt-14">
      <PageIntro
        eyebrow={user.email}
        title={
          <>
            Your <Accent>profile.</Accent>
          </>
        }
        description="Allergies and spice level are checked on every order, whether you tap or ask the host."
      />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className="rounded-[24px] border bg-card p-6 sm:p-7">
          <h2 className="mb-5 font-display text-[1.6rem] leading-tight">
            About you
          </h2>
          <ProfileForm profile={profile} />
          <div className="mt-6 border-t pt-5">
            <OfferEmailsToggle initial={!unsub?.data} />
          </div>
        </section>
        <section
          id="addresses"
          className="rounded-[24px] border bg-card p-6 sm:p-7"
        >
          <h2 className="mb-5 font-display text-[1.6rem] leading-tight">
            Addresses
          </h2>
          <ul className="mb-6 space-y-2 text-sm">
            {addresses.map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between gap-3 rounded-[16px] border p-3.5"
              >
                <span>
                  <b>{a.label}</b>
                  {a.is_default ? " (default)" : ""}: {a.line1}
                  {a.line2 ? `, ${a.line2}` : ""}, {a.city} {a.pincode}
                </span>
                <DeleteAddressButton id={a.id} />
              </li>
            ))}
            {addresses.length === 0 && (
              <li className="text-muted-foreground">No addresses yet.</li>
            )}
          </ul>
          <AddressForm />
        </section>
      </div>
    </div>
  );
}
