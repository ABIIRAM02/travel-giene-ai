"use client";

import { useAppSelector } from "@/redux/hooks";
import { Search, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";

const DashboardNav = () => {
  const user: any = useAppSelector((state) => state.auth.user);
  const selctedTab = useAppSelector((state) => state.sidebar.selectedTab);
  const router = useRouter();

  const handleUpgrade = async () => {
    router.push("/dashboard/billing");
    setTimeout(() => {
      const element = document.getElementById("available-plans-section");
      element?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 1000);
  };

  return (
    <main className="px-5 py-2 flex justify-between items-center border h-16 fixed w-[calc(100%-100%/6)] top-0 bg-background/85 backdrop-blur-xl z-20">
      <h4 className="text-[15px] font-semibold tracking-tight">{selctedTab}</h4>
      <div className="flex-1">
        <div className="flex w-3/5 px-2 items-center gap-3 mx-auto relative">
          <Search className="h-4 w-4 text-muted-foreground absolute left-5 -translate-y-1/2 top-1/2" />
          <input
            type="text"
            className="h-10 w-full rounded-full border border-border bg-secondary/60 pl-10 pr-16 text-sm placeholder:text-muted-foreground focus:border-primary/40 focus:bg-white focus:outline-none"
            placeholder="Search trips, place, or ask AI..."
          />
        </div>
      </div>
      <section className="flex items-center gap-4">
        <div className="flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 text-xs ">
          <span className="font-semibold flex items-center gap-2  text-foreground tabular-nums">
            <Sparkles className="h-4 w-4 text-primary" />
            {user?.purchasedCredits + user?.subscriptionCredits}
          </span>
          <span className=" text-foreground">credits</span>
        </div>
        {user?.plan === "FREE" ? (
          <button
            onClick={handleUpgrade}
            className="rounded-full bg-gradient-primary px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:opacity-95 flex cursor-pointer"
          >
            Upgrade
          </button>
        ) : null}
        <div className="">
          <span className="uppercase font-light tracking-wider">
            {user?.name}
          </span>
        </div>
      </section>
    </main>
  );
};

export default DashboardNav;
