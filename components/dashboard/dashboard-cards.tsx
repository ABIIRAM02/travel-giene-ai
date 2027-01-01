"use client";

import { useAppSelector } from "@/redux/hooks";
import { capitaliseString } from "@/utils/helpers";
import { ChartNoAxesColumnIncreasing, Plane, Sparkles } from "lucide-react";

const Card = ({
  title,
  value,
  Icon,
}: {
  title: string;
  value: number | string;
  Icon: any;
}) => {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm flex-1">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          {title}
        </span>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent">
          <Icon
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className=" h-4 w-4 text-primary"
            aria-hidden="true"
          />
        </div>
      </div>
      <div className="mt-4 text-3xl font-semibold  tabular-nums text-primary">{value}</div>
    </div>
  );
};

const DashboardCards = () => {

  const user = useAppSelector((state) => state.auth.user);
  const totalTrips = useAppSelector(state => state.trip.totalTrips)

  return (
    <section className="flex gap-4">
      <Card title="Trips Created" value={totalTrips ? totalTrips : "--"} Icon={Plane} />
      <Card
        title="Credits Remaining"
        value={
          (user?.purchasedCredits as number) +
          (user?.subscriptionCredits as number)
        }
        Icon={Sparkles}
      />
      <Card title="Active Plan" value={capitaliseString(user?.plan as string)} Icon={ChartNoAxesColumnIncreasing} />
    </section>
  );
};

export default DashboardCards;
