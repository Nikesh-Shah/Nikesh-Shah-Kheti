const HowItWorks = () => {
  return (
    <section className="relative overflow-hidden border-y border-primary/15 bg-[#ececec] py-12 sm:py-16 lg:py-20">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_18%,rgba(32,96,62,0.08),transparent_44%),radial-gradient(circle_at_88%_80%,rgba(227,170,42,0.12),transparent_42%)]" />

      <div className="container relative mx-auto px-4">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="animate-fade-in lg:col-span-5" style={{ animationDelay: "90ms" }}>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-primary/80">
              Smart Farming, Reimagined
            </p>

            <h2 className="text-balance text-[2.1rem] font-semibold leading-[1.08] text-[#1f6f43] sm:text-5xl lg:text-[4rem]">
              <span className='font-["Playfair_Display",Georgia,serif] text-[0.86em] font-normal tracking-tight'>
                Experience the
              </span>
              <span className="block mt-2 font-bold tracking-[-0.02em]">
                "Gold Standard"<br />
                of Modern Farming
              </span>
            </h2>

            <p
              className="mt-8 max-w-xl text-base leading-8 text-[#6a6d73] sm:text-[1.12rem]"
              style={{ animation: "fadeIn 0.7s ease-out 220ms both" }}
            >
              Kheti brings precision tools, practical AI guidance, and direct market access into one
              seamless flow. From field data to buyer delivery, every step is designed to help farmers
              operate smarter, reduce uncertainty, and grow consistent income.
            </p>
          </div>

          <div className="animate-fade-in lg:col-span-7" style={{ animationDelay: "180ms" }}>
            <div className="group relative overflow-hidden rounded-sm border border-black/10 bg-white shadow-[0_24px_60px_rgba(20,28,44,0.2)]">
              <img
                src="/womanwithorange.png"
                alt="Farmer field view"
                className="h-[320px] w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03] sm:h-[420px] lg:h-[520px]"
              />

              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/35 to-transparent" />
              <div className="absolute left-5 top-5 rounded-full border border-white/30 bg-black/30 px-4 py-1 text-[11px] font-medium uppercase tracking-[0.22em] text-white backdrop-blur-sm">
                Kheti Vision
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
