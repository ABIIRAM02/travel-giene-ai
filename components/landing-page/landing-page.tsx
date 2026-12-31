"use client"
import Navbar from "../navigation-bar";
import { ArrowRight, Play, Sparkle, Sparkles } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import { useRouter } from "next/navigation";

const LandingPage = () => {
  const user = useAppSelector((state) => state.auth.user);
  const isUserLoggedIn = Boolean(user);
  const router = useRouter();

  const handleRedirection = () => {
    isUserLoggedIn ? router.push("/dashboard/ai-planner") : router.push("/login");
  };

  return (
    <section className="bg-background h-screen overflow-hidden">
      <Navbar isLandingPage={true} />
      <section className="relative overflow-hidden bg-gradient-hero">
        <div className="pointer-events-none absolute inset-0 bg-gradient-mesh"></div>
        <div className="relative mx-auto max-w-7xl px-6 pt-20 pb-28 md:pt-28">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-border bg-white/70 px-3 py-1 backdrop-blur">
              <span className="inline-flex h-1.5 w-1.5 rounded-full bg-primary"></span>
              <span className="text-xs font-medium text-muted-foreground">
                Now with Gemini 3 & real-time flight data
              </span>
            </div>
            <h1 className="mt-6 text-5xl font-semibold leading-[1.05] tracking-tight text-foreground md:text-7xl">
              Plan Your Dream Trip <br />
              <span className="gradient-text">with AI</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Generate personalized itineraries, budgets, packing lists, and
              travel recommendations in seconds.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={handleRedirection}
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-primary px-6 py-3 text-sm font-medium text-white shadow-glow transition-transform hover:scale-[1.03] cursor-pointer "
              >
                Start Planning
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <button className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-6 py-3 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-secondary cursor-pointer ">
                <Play className="h-4 w-4 fill-current" />
                Watch Demo
              </button>
            </div>
          </div>

          <section className=" mx-auto mt-14 max-w-3xl group rounded-2xl border border-border bg-white p-2 shadow-elevated">
            <div className="flex items-center gap-3 rounded-xl bg-secondary/60 px-4 py-3">
              <Sparkles className="h-5 w-5 shrink-0 text-primary" />
              <input
                type="text"
                className="w-full bg-transparent text-sm text-foreground placeholder:text-foreground focus:outline-none md:text-base"
                placeholder="Plan a 5-day munnar trip with-in ₹10,000 for a couple who love food and photography"
              />
              <button
                onClick={handleRedirection}
                className="hidden shrink-0 rounded-lg bg-gradient-primary px-4 py-2 text-sm font-medium text-white shadow-sm hover:opacity-95 sm:inline-flex"
              >
                Generate
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 px-3 py-3 text-xs text-muted-foreground">
              <span className="font-medium text-foreground/80">Try:</span>
              <button className="rounded-full border border-border bg-white px-3 py-1 transition-colors hover:border-primary/40 hover:text-foreground">
                5 days in Darjeeling with kids
              </button>
              <button className="rounded-full border border-border bg-white px-3 py-1 transition-colors hover:border-primary/40 hover:text-foreground">
                Solo backpacking ladakh under ₹70,000
              </button>
              <button className="rounded-full border border-border bg-white px-3 py-1 transition-colors hover:border-primary/40 hover:text-foreground">
                Weekend in Jaipur, luxury
              </button>
            </div>
          </section>
        </div>
      </section>
    </section>
  );
};

export default LandingPage;
