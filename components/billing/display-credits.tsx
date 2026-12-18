import React from "react";
import CardWrapper from "./card-wrapper";
import { IconWrapper } from "../ui/icon-wrapper";
import { ChevronRight, Coins, ShoppingBag, Sparkles } from "lucide-react";

const DiaplayCredits = () => {
  return (
    <section className="flex gap-5 p-1 flex-wrap">
      <CardWrapper
        primary={true}
        header={"Total Available Credits"}
        credits={150}
        icon={
          <div className="rounded-full p-3 bg-primary-foreground/15 absolute right-5">
            <IconWrapper
              IconName={Coins}
              style={{
                color: "var(--primary-foreground)",
              }}
            />
          </div>
        }
      >
        <div className="flex gap-2  text-xs">
          <p>100 subscription</p>
          <p>Never expire</p>
        </div>
      </CardWrapper>
      <CardWrapper
        primary={false}
        header={"Subscription Credits"}
        credits={100}
        icon={
          <div className="rounded-full p-3 bg-accent absolute right-5">
            <IconWrapper
              IconName={Sparkles}
              style={{
                color: "var(--primary)",
              }}
            />
          </div>
        }
      >
        <div className="flex justify-between items-center w-full text-xs">
          <span className="inline-flex items-center rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-accent-foreground">Explorer Plan</span>
          <p className="text-muted-foreground">Resets on Dec 1, 2026</p>
        </div>
      </CardWrapper>
      <CardWrapper
        primary={false}
        header={"Purchased Credits"}
        credits={50}
        icon={
          <div className="rounded-full p-3 bg-chart-2/10 absolute right-5">
            <IconWrapper
              IconName={ShoppingBag}
              style={{
                color: "var(--chart-2)",
              }}
            />
          </div>
        }
      >
        <div className="flex justify-between items-center w-full text-xs">
          <p className="text-chart-3 font-medium">Never expire</p>
          <button className="inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-8 px-3 text-xs rounded-lg">Buy Credits <ChevronRight className="h-3.5 w-3.5" /></button>
        </div>
      </CardWrapper>
    </section>
  );
};

export default DiaplayCredits;
