export default async function ReceiptPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-8 py-14">
      <div className="bg-light-surface rounded-xl p-8 shadow-elevated-card flex flex-col gap-3">
        <span className="font-label font-semibold text-label-md uppercase tracking-[0.06em] text-light-primary">
          Guest Receipt
        </span>
        <h1 className="font-display font-bold text-headline-lg text-brand-navy tabular-nums">
          Booking {code}
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Online receipt ticket stub — full verification details and QR pass coming in Phase 1.
        </p>
      </div>
    </section>
  );
}
