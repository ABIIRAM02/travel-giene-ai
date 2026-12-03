import { AVAILABLE_PLANS } from "@/utils/constants";
import React from "react";
import { IconWrapper } from "../ui/icon-wrapper";
import { Check } from "lucide-react";

const AvailablePlan = () => {
  const current = "Explorer";

  return (
    <section className="flex flex-col gap-3 mt-5">
      <div className="flex items-end justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl ">Available Plans</h2>
          <p className="text-muted-foreground">
            Choose the pace that fits the way you travel.
          </p>
        </div>

        <p className="text-muted-foreground text-xs">
          Simple monthly pricing · cancel anytime
        </p>
      </div>

      <div className="flex gap-4 flex-wrap">
        {AVAILABLE_PLANS.map((plan: any) => (
          <div
            className={`border rounded-2xl flex flex-col w-[calc((100%-2rem)/3)] gap-6 p-4 shadow-sm ${plan.wrapperStyle}`}
          >
            <div className="flex items-center justify-between w-full" >
              <div className="flex gap-2 items-center">
                <div className={`rounded-full h-9 w-9 flex items-center justify-center ${plan.iconStyle}`}>
                  <plan.iconName className='h-5 w-5' />
                </div>
                <h2 >{plan.header}</h2>
              </div>

              {plan.header === "Explorer" && <p className="rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase text-accent-foreground" >Most popular</p>}
            </div>

            <div className="flex flex-col gap-1 border-b pb-4">
              <div className="flex gap-1 items-end">
                <h2 className="text-3xl">{plan.price}</h2>
                <span className="text-sm text-muted-foreground">/ month</span>
              </div>
              <p className="text-muted-foreground">{plan.description}</p>
            </div>

            <div className="flex flex-col gap-2">
              {plan.list.map((point: any) => (
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-chart-3" /> {point}
                </li>
              ))}
            </div>

            <button
              className={` ${current === plan.header && "bg-primary/50 text-primary-foreground font-medium"} inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 w-full rounded-lg mt-auto`}
              disabled={current === plan.header}
            >
              {current === plan.header
                ? "Current Plan"
                : "Switch to " + plan.actionText}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
};

export default AvailablePlan;
