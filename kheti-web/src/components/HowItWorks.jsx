const HowItWorks = () => {
  return (
    <section className="relative overflow-hidden border-y border-primary/15 bg-[#f7f2e9] py-12 sm:py-16 lg:py-20">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_20%,rgba(32,96,62,0.12),transparent_48%),radial-gradient(circle_at_86%_78%,rgba(227,170,42,0.14),transparent_44%)]" />

      <div className="container relative mx-auto px-4">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="animate-fade-in lg:col-span-5" style={{ animationDelay: "90ms" }}>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-primary/80">
              How It Works
            </p>

            <h2 className="text-balance text-[2.1rem] font-semibold leading-[1.08] text-[#1f6f43] sm:text-5xl lg:text-[4rem]">
              <span className='font-["Playfair_Display",Georgia,serif] text-[0.86em] font-normal tracking-tight'>
                Your steps to
              </span>
              <span className="block mt-2 font-bold tracking-[-0.02em]">
                Smarter Farming
              </span>
            </h2>

            <div className="mt-8 space-y-4" style={{ animation: "fadeIn 0.7s ease-out 220ms both" }}>
              {[
                {
                  title: "Create your farm profile",
                  detail: "Sign up, add location, crops, and key field details.",
                },
                {
                  title: "Track field conditions",
                  detail: "Monitor soil, weather, and crop activity in one view.",
                },
                {
                  title: "Get daily actions",
                  detail: "Receive recommendations and early risk alerts.",
                },
                {
                  title: "Plan and sell smarter",
                  detail: "Connect to the marketplace and act with confidence.",
                },
              ].map((step, index) => (
                <div
                  key={step.title}
                  className="flex items-start gap-4 rounded-2xl border border-white/60 bg-white/75 p-4 shadow-[0_12px_30px_rgba(20,28,44,0.08)] backdrop-blur-sm"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-sm font-semibold">
                    {String(index + 1).padStart(2, "0")}
                  </div>
                  <div>
                    <p className="text-base font-semibold text-foreground">{step.title}</p>
                    <p className="mt-1 text-sm leading-7 text-muted-foreground">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="animate-fade-in lg:col-span-7" style={{ animationDelay: "180ms" }}>
            <div className="relative mx-auto flex max-w-3xl items-center justify-center">
              <div className="pointer-events-none absolute h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(31,111,67,0.2)_0%,rgba(227,170,42,0.18)_48%,transparent_72%)] blur-2xl animate-[float_10s_ease-in-out_infinite] sm:h-[460px] sm:w-[460px]" />
              <div className="pointer-events-none absolute h-[260px] w-[260px] rounded-full border border-white/35 bg-white/25 blur-xl sm:h-[320px] sm:w-[320px]" />

              <img
                src="/howitworks.png"
                alt="Kheti assistant character"
                className="relative z-10 w-full max-w-[520px] select-none object-contain transition-transform duration-700 ease-out motion-safe:animate-[float_8s_ease-in-out_infinite] hover:-translate-y-2 hover:scale-[1.03]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
