"use client";

import { Progress } from "../ui/progress";
import { CreditCard, Ticket, X } from "lucide-react";
import { IconWrapper } from "../ui/icon-wrapper";
import { profileSelect } from "@/utils/types";
import { useAppSelector } from "@/redux/hooks";
import { formattedDate } from "@/utils/helpers";
import { AVAILABLE_PLANS, SUBSCRIPTION_PLANS } from "@/utils/constants";
import { useRef } from "react";
import { useTransactionsFetch } from "@/hooks/use-transactions-fetch";

const CurrentPlan = () => {
  const user = useAppSelector((state) => state.auth.user) as profileSelect;
  const { data, isPending, isError } = useTransactionsFetch(1, 100);

  const getPlan = {
    FREE: 0,
    EXPLORER: 1,
    ADVENTURER: 2,
  };

  const currentPlan =
    AVAILABLE_PLANS[getPlan[user?.plan as keyof typeof getPlan]];

  const { credits, header, price } = currentPlan || {
    credits: "",
    header: "",
    price: "",
  };

  type PlanStatus = {
    status: string;
    color: "chart-1" | "chart-3" | "chart-4";
  };

  const STATUS_CONFIG: Record<string, PlanStatus> = {
    ACTIVE: { status: "Active", color: "chart-3" },
    SCHEDULED_CANCELLATION: {
      status: "Cancellation Scheduled",
      color: "chart-1",
    },
    SCHEDULED_DOWNGRADE: { status: "Downgrade Scheduled", color: "chart-1" },
    CANCELED: { status: "Canceled", color: "chart-4" },
    PAST_DUE: { status: "Past-due", color: "chart-1" },
    INCOMPLETE: { status: "Incomplete", color: "chart-1" },
    EXPIRED: { status: "Expired", color: "chart-4" },
  };

  const statusDotColor: Record<PlanStatus["color"], string> = {
    "chart-1": "bg-chart-1",
    "chart-3": "bg-chart-3",
    "chart-4": "bg-chart-4",
  };
  const statusBgColor: Record<PlanStatus["color"], string> = {
    "chart-1": "bg-chart-1/10 text-chart-1",
    "chart-3": "bg-chart-3/10 text-chart-3",
    "chart-4": "bg-chart-4/10 text-chart-4",
  };

  const getCurrentPlanStatus = (status: string): PlanStatus => {
    const normalizedStatus = status?.toUpperCase();
    return STATUS_CONFIG[normalizedStatus] ?? { status, color: "chart-1" };
  };

  const { status, color } = getCurrentPlanStatus(
    user?.subscription?.status,
  ) || { status: "", color: "" };

  const scrollToSection = () => {
    const element = document.getElementById("available-plans-section");
    element?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const getUsedCredits = () => {
    return data?.creditTransactions.transactions.reduce(
      (acc: any, data: any) => {
        if (data.creditChanges == -5) {
          return acc + 5;
        }

        if (data.description.includes("Refund")) {
          return acc - 5;
        }
        return acc;
      },
      0,
    );
  };

  return (
    <section className="flex flex-col gap-3 mt-2">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl ">Current Subscription</h2>
          <p className="text-muted-foreground">
            Your plan and monthly credit allowance.
          </p>
        </div>

        {statusDotColor[color] && (
          <span
            className={`mr-5 inline-flex items-center gap-1.5 rounded-full ${statusBgColor[color]} px-4 py-1 text-xs font-semibold`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${statusDotColor[color]} animate-caret-blink`}
            ></span>{" "}
            {status}
          </span>
        )}
      </div>

      <div className="bg-card p-6 rounded-3xl border border-border shadow-sm">
        <div className="flex gap-5 ">
          <section className="flex flex-col gap-3">
            <div className="flex gap-3 items-center pb-5 border-b pl-1">
              <div
                className={`rounded-full h-12 w-12 flex items-center justify-center bg-secondary-foreground/90 text-secondary`}
              >
                {currentPlan?.iconName ? (
                  <currentPlan.iconName className="h-6 w-6" />
                ) : (
                  ""
                )}
              </div>

              <div>
                <p className="text-2xl font-semibold">{header}</p>
                <p className="text-muted-foreground">₹{price} /month</p>
              </div>
            </div>

            <div className="flex w-full my-5">
              <div className="w-56 flex flex-col gap-0.5">
                <p className="text-muted-foreground text-xs">
                  Next billing date
                </p>
                <h2 className="text-sm">
                  {user?.subscription
                    ? formattedDate(
                        user?.subscription?.currentPeriodEnd as Date,
                      )
                    : "--"}
                </h2>
              </div>
              <div className="w-56 flex flex-col gap-0.5">
                <p className="text-muted-foreground text-xs">
                  Monthly allocation
                </p>
                <h2 className="text-sm">{credits} credits</h2>
              </div>
              <div className="w-56 flex flex-col gap-0.5">
                <p className="text-muted-foreground text-xs">Renewal</p>
                <h2 className="text-sm">Monthly · ₹{price}</h2>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={scrollToSection}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 rounded-lg"
              >
                <CreditCard className="h-4 w-4" />
                Manage Subscription
              </button>
              <button
                onClick={scrollToSection}
                disabled={user?.plan === "FREE"}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 hover:bg-accent h-9 px-4 py-2 rounded-lg text-muted-foreground hover:text-destructive"
              >
                <X className="h-4 w-4" />
                Cancel Subscription
              </button>
            </div>
          </section>
          <section className=" flex-1 border-l pl-2 flex items-center">
            <div className=" w-full flex flex-col p-5 gap-5">
              <h2 className="text-lg">Monthly credit usage</h2>
              <div className="flex flex-col gap-2">
                <div className="flex gap-1 items-end">
                  <h2 className="text-3xl">{getUsedCredits()}</h2>
                  <span className="text-sm text-muted-foreground">
                    {" "}
                    / {credits} credits used
                  </span>
                </div>
                <Progress
                  value={getUsedCredits()}
                  max={currentPlan?.credits}
                  className="w-full max-w-sm"
                ></Progress>

                <p className="text-muted-foreground text-xs">
                  Resets on{" "}
                  {user?.subscription
                    ? formattedDate(
                        user?.subscription?.currentPeriodEnd as Date,
                      )
                    : "--"}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </section>
  );
};

export default CurrentPlan;
