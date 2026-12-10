export default function WellnessPage() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 py-14">
      <div className="bg-light-surface rounded-xl p-8 shadow-elevated-card flex flex-col gap-3">
        <span className="font-label font-semibold text-label-md uppercase tracking-[0.06em] text-light-primary">
          Wellness Studio
        </span>
        <h1 className="font-display font-bold text-display-md-mobile sm:text-display-md text-brand-navy">
          Studio Classes &amp; 1-on-1 Coaching
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant max-w-[55ch]">
          Reformer Pilates, Mobility &amp; Recovery Flow, and private coaching — interactive schedule coming in Phase 1.
        </p>
      </div>
    </section>
  );
}
