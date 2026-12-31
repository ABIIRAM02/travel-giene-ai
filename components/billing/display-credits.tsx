"use client";

import React from "react";
import CardWrapper from "./card-wrapper";
import { IconWrapper } from "../ui/icon-wrapper";
import { ChevronRight, Coins, ShoppingBag, Sparkles } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import { profileSelect } from "@/utils/types";
import { capitaliseString, formattedDate } from "@/utils/helpers";

const DiaplayCredits = () => {
  const user = useAppSelector((state) => state.auth.user) as profileSelect;

    const scrollToSection = () => {
    const element = document.getElementById("purchanse-credits-section");
    element?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <section className="flex gap-5 p-1 flex-wrap">
      <CardWrapper
        primary={true}
        header={"Total Available Credits"}
        credits={user?.purchasedCredits + user?.subscriptionCredits}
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
        <div className="flex gap-1  text-xs">
          <p>{user?.subscriptionCredits} subscription | </p>
          <p>{user?.purchasedCredits} Purchased</p>
        </div>
      </CardWrapper>
      <CardWrapper
        primary={false}
        header={"Subscription Credits"}
        credits={user?.subscriptionCredits}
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
          <span className="inline-flex items-center rounded bg-accent px-4 py-1 text-[11px] font-semibold text-accent-foreground">
            { user?.plan ? capitaliseString(user?.plan) : '' }
          </span>
          <p className="text-muted-foreground">
            Resets on {user?.subscription ? formattedDate(user?.subscription?.currentPeriodEnd as Date) : "--"}
          </p>
        </div>
      </CardWrapper>
      <CardWrapper
        primary={false}
        header={"Purchased Credits"}
        credits={user?.purchasedCredits}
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
          <button onClick={scrollToSection} className="inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-8 px-3 text-xs rounded-lg">
            Buy Credits <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </CardWrapper>
    </section>
  );
};

export default DiaplayCredits;
