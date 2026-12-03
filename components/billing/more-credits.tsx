"use client";

import { MORE_CREDITS } from "@/utils/constants";
import { Coins } from "lucide-react";

const MoreCredits = () => {
  const handleBuyMore = async (credits, amount, pack) => {
    const data = await fetch("/api/api-test/billing-test", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        credits,
        amount,
        pack
      }),
    });
    const res = await data.json();
    console.log(res)
  };

  return (
    <section className="mt-5 flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl ">Need More Credits?</h2>
        <p className="text-muted-foreground">
          Purchase additional credits whenever you need them. Your purchased
          credits never expire.
        </p>
      </div>

      <section className="flex gap-4">
        {MORE_CREDITS.map((pack) => (
          <article className="rounded-2xl border border-border bg-card p-5 shadow-sm w-1/3">
            <div className="flex items-start justify-between border-b border-border pb-4 mb-4">
              <div className="flex flex-col gap-1">
                <h2 className="text-sm">{pack.packName}</h2>
                <h2 className="text-3xl">{pack.credits}</h2>
                <p className="text-xs text-muted-foreground">
                  credits · never expire
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-chart-2/10 text-chart-2">
                <Coins className="h-5 w-5" />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <h2 className="text-2xl">₹{pack.price}</h2>
              <button
                onClick={() => handleBuyMore(pack.credits, pack.price, pack.packName)}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 bg-gradient-primary text-primary-foreground shadow h-8 px-3 text-xs rounded-lg"
              >
                Buy Now
              </button>
            </div>
          </article>
        ))}
      </section>
    </section>
  );
};

export default MoreCredits;
