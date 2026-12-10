/**
 * Two-column frame for the auth pages: the form on the left and, on large screens, a dish photo
 * with what the AI host remembers once you're signed in.
 */
export function AuthFrame({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
      <div className="mx-auto w-full max-w-sm lg:py-12">
        <h1 className="font-display text-[3rem] leading-[0.95] sm:text-[3.6rem]">{title}</h1>
        {subtitle && <p className="mt-4 text-[17px] leading-relaxed text-muted-foreground">{subtitle}</p>}
        <div className="mt-9">{children}</div>
      </div>

      <aside aria-hidden className="relative hidden min-h-[560px] overflow-hidden rounded-[32px] bg-muted lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/dishes/photos/masala-dosa.webp" alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 p-10 text-white">
          <p className="w-fit rounded-full bg-white/95 px-4 py-2 text-[15px] text-[#14130f]">“Reorder my usual.”</p>
          <p className="mt-6 max-w-md font-display text-[2.4rem] leading-[1]">
            Your allergies, address and usual, <span className="text-saffron">remembered.</span>
          </p>
          <p className="mt-3 max-w-md text-[15px] text-white/75">Saved once in your profile and checked on every order, whether you tap or talk.</p>
        </div>
      </aside>
    </div>
  );
}
