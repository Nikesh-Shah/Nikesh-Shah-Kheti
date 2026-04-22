import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Smartphone, ShieldCheck, Zap } from "lucide-react";

const highlights = [
	{
		icon: Sparkles,
		label: "Guided planning",
		value: "AI-backed daily insights",
	},
	{
		icon: Smartphone,
		label: "Mobile first",
		value: "Everything in one pocket view",
	},
	{
		icon: ShieldCheck,
		label: "Trusted support",
		value: "Reliable alerts and reminders",
	},
];

const Advertise = () => {
	return (
		<section className="relative overflow-hidden border-y border-primary/15 bg-[#f7f2e9] py-14 sm:py-18 lg:py-24">
			<div className="pointer-events-none absolute inset-0 overflow-hidden">
				<div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(30,111,67,0.22),transparent_65%)] blur-2xl animate-[float_10s_ease-in-out_infinite]" />
				<div className="absolute right-[-4rem] top-[-2rem] h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(227,170,42,0.28),transparent_62%)] blur-3xl animate-[float_12s_ease-in-out_infinite_reverse]" />
				<div className="absolute bottom-0 left-1/3 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(15,23,42,0.08),transparent_70%)] blur-3xl animate-[float_14s_ease-in-out_infinite]" />
				<div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.55)_0%,rgba(255,255,255,0.18)_46%,rgba(255,255,255,0)_100%)]" />
			</div>

			<div className="container relative mx-auto px-4">
				<div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-6">
					<div className="animate-fade-in lg:col-span-5" style={{ animationDelay: "80ms" }}>

						<h2 className="text-balance text-[2.2rem] font-semibold leading-[1.04] text-[#1f6f43] sm:text-5xl lg:text-[4.25rem]">
							<span className='font-["Playfair_Display",Georgia,serif] text-[0.86em] font-normal tracking-tight'>
								Your farm,
							</span>
							<span className="mt-2 block font-bold tracking-[-0.03em]">
								in a beautiful
								<br />
								digital window
							</span>
						</h2>

						<p
							className="mt-8 max-w-xl text-base leading-8 text-[#5e625f] sm:text-[1.08rem]"
							style={{ animation: "fadeIn 0.7s ease-out 220ms both" }}
						>
							Kheti brings crop guidance, market awareness, and daily action prompts into one focused
							experience. The result is a calmer workflow, clearer decisions, and a stronger farm
							operation.
						</p>

						<div className="mt-8 grid gap-3 sm:grid-cols-3" style={{ animation: "fadeIn 0.7s ease-out 300ms both" }}>
							{highlights.map((item, index) => {
								const Icon = item.icon;
								return (
									<div
										key={item.label}
										className="group rounded-2xl border border-white/60 bg-white/80 p-4 shadow-[0_12px_30px_rgba(20,28,44,0.08)] backdrop-blur-sm transition-transform duration-300 hover:-translate-y-1"
										style={{ animationDelay: `${index * 100}ms` }}
									>
										<div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 transition-transform duration-300 group-hover:scale-110">
											<Icon className="h-5 w-5" />
										</div>
										<p className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground/70">
											{item.label}
										</p>
										<p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.value}</p>
									</div>
								);
							})}
						</div>


					</div>
<div className="animate-fade-in lg:col-span-7" style={{ animationDelay: "160ms" }}>
  <div className="relative mx-auto flex max-w-3xl flex-col items-center">
    <div className="relative mx-auto flex min-h-[440px] w-full flex-col items-center justify-center sm:min-h-[540px] lg:min-h-[620px]">
      <div className="pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(31,111,67,0.2)_0%,rgba(227,170,42,0.18)_45%,transparent_72%)] blur-2xl animate-[float_10s_ease-in-out_infinite] sm:h-[520px] sm:w-[520px]" />
      <div className="pointer-events-none absolute h-[300px] w-[300px] rounded-full border border-white/35 bg-white/20 blur-xl animate-pulse sm:h-[380px] sm:w-[380px]" />
      <div className="pointer-events-none absolute bottom-10 h-24 w-[64%] rounded-full bg-black/15 blur-3xl animate-[float_12s_ease-in-out_infinite]" />

      <img
        src="/laptop.png"
        alt="Kheti dashboard displayed on laptop"
        className="relative z-10 mx-auto w-full max-w-[840px] select-none object-contain
          transition-all duration-500 ease-out
          motion-safe:animate-[float_8s_ease-in-out_infinite]
          hover:-translate-y-3 hover:scale-[1.06]
          hover:drop-shadow-[0_32px_60px_rgba(31,111,67,0.25)]"
      />

     
      <div className="relative z-10 mt-4 ml-65 flex w-full max-w-[650px] flex-col gap-5 sm:mt-5 sm:flex-row">
        <Link to="/register" className="w-full sm:w-auto">
          <Button
            size="xl"
            className="w-full rounded-full bg-primary px-7 text-primary-foreground shadow-[0_18px_40px_rgba(31,111,67,0.28)] hover:bg-primary/90 sm:w-auto cursor-pointer"
          >
            Start Free Today
            <ArrowRight className="h-5 w-5" />
          </Button>
        </Link>

        <Link to="/marketplace" className="w-full sm:w-auto">
          <Button
            size="xl"
            variant="outline"
						className="w-full rounded-full border-2 border-primary/20 bg-white/70 px-7 text-foreground backdrop-blur-sm hover:border-primary hover:bg-primary hover:text-white sm:w-auto cursor-pointer"
          >
            Explore Marketplace
          </Button>
        </Link>
      </div>
    </div>
  </div>
</div>


					
				</div>
			</div>
		</section>
	);
};

export default Advertise;
