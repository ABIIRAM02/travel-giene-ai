import { ImageWithFallback } from "@/components/ui/custom/image-with-fallback";
import { Check, Sparkles } from "lucide-react";
import React from "react";

const RegisterInfocard = () => {
  return (
    <main className=" relative hidden lg:block h-full">
      <ImageWithFallback
        sizes="100%"
        className="absolute h-full w-full object-cover"
        src="/images/signup.jpg"
        alt="login wallpaper"
        fill
      />

      <div className="absolute inset-0 bg-linear-to-t from-stone-950/80 via-stone-900/25 to-transparent" />

      <div className="absolute bottom-0 z-10 max-w-md p-12 text-white">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs backdrop-blur-md ring-1 ring-white/20 ">
          <Sparkles
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
            aria-hidden="true"
          />
          Join 24,000+ travellers
        </div>
        <h2 className="mt-6 text-4xl font-semibold leading-tight tracking-tight">
          Your next trip, planned in seconds.
        </h2>
        <p className="mt-3 text-white/80">
          TravelGenie turns a single sentence into a full itinerary, budget and
          packing list — tailored to how you love to travel.
        </p>
        <ul className="mt-8 space-y-3">
          <li className="flex items-start gap-3 text-sm text-white/90">
            <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white/20 ring-1 ring-white/30">
              <Check
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-check h-3 w-3"
                aria-hidden="true"
              />
            </span>
            5 AI itineraries every month, free forever
          </li>
          <li className="flex items-start gap-3 text-sm text-white/90">
            <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white/20 ring-1 ring-white/30">
              <Check
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3 w-3"
                aria-hidden="true"
              />
            </span>
            Smart budgets, weather info &amp; weather insights
          </li>
          <li className="flex items-start gap-3 text-sm text-white/90">
            <span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white/20 ring-1 ring-white/30">
              <Check
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3 w-3"
                aria-hidden="true"
              />
            </span>
            Save trips, export to PDF and share publicly
          </li>
        </ul>
      </div>
    </main>
  );
};

export default RegisterInfocard;
