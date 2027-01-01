"use client";

import { SIDE_BAR_OPTIONS } from "@/utils/constants";
import GradintWrapper from "../ui/gradient-wrapper";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTripPoll } from "@/hooks/trips/use-trip-poll";
import { appToast } from "../ui/toaster";
import { useGenerateItinerary } from "@/hooks/use-generate-itinerary";
import { IconWrapper } from "../ui/icon-wrapper";
import { LogOut, Sparkles } from "lucide-react";
import { logout } from "@/services/client/auth.client";
import { clearUser } from "@/redux/slices/auth.slice";
import { clearTripsData } from "@/redux/slices/trip.slice";
import {
  clearGenerateItineraryForId,
  setIsToastDisplayed,
} from "@/redux/slices/itinerary.slice";
import { clearCreditsState } from "@/redux/slices/credit.slice";
import { appToastError } from "@/lib/errors/toast-error";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { useQueryClient } from "@tanstack/react-query";
import { persistor } from "@/redux/store";
import { setSelectedTab } from "@/redux/slices/side-bar.slice";

const Sidebar = () => {
  const isToastDisplayed = useAppSelector(
    (state) => state.itinerary.isToastDisplayed,
  );
  const pathname = usePathname();
  const selctedTab = useAppSelector((state) => state.sidebar.selectedTab);
  const router = useRouter();
  const dispatch = useAppDispatch();

  const generateMutation = useGenerateItinerary();
  const tripPollQuery = useTripPoll();

  const queryClient = useQueryClient();

  const handleOptionSelect = (option: string) => {
    dispatch(setSelectedTab(option));
    const stringUpdate = option.replace(" ", "-").toLowerCase();
    if (option === "Dashboard") {
      router.push("/dashboard");
    } else {
      router.push(`/dashboard/${stringUpdate}`);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      // 1. Clear persisted state from localStorage ("trip-genie-root")
      await persistor.purge();

      // 2. Reset all Redux slices back to initialState
      dispatch({ type: "auth/logout" });

      // 3. Clear all cached TanStack Query data (["me"], ["trips"], etc.)
      queryClient.clear();
      router.replace("/login");
    } catch (error) {
      appToastError(error);
    }
  };

  const getSelectedTab = (option: string) => {
    switch (option) {
      case "my-trips":
        return "My Trips";
      case "ai-planner":
        return "AI Planner";
      case "billing":
        return "Billing";
      default:
        return "Dashboard";
    }
  };

  const handleHomePage = () => {
    router.push("/");
  };

  useEffect(() => {
    switch (tripPollQuery?.data?.trip?.itineraryStatus) {
      case "PENDING": {
        dispatch(setIsToastDisplayed(false));
        appToast.info({
          title: "Ready to generate",
          description: "Your itinerary is about to be created.",
          closeButton: true,
        });
        break;
      }
      case "GENERATING": {
        appToast.info({
          title: "Creating your itinerary ✨",
          description:
            "Feel free to explore the app. We'll have your itinerary ready soon.",
          closeButton: true,
        });
        break;
      }
      case "COMPLETED": {
        if (!isToastDisplayed) {
          appToast.success({
            title: "Itinerary Ready!",
            description:
              "Your personalized itinerary has been generated successfully.",
            duration: 15000,
            closeButton: true,
          });
          dispatch(setIsToastDisplayed(true));
          queryClient.invalidateQueries({ queryKey: ["recent-trips"] });
          break;
        }
        break;
      }
      case "FAILED": {
        if (!isToastDisplayed) {
          appToast.error({
            title: "Error",
            description: "Itinerary generation failed. Please try again.",
            action: {
              label: "Retry",
              onClick: () => {
                generateMutation.mutate(
                  tripPollQuery?.data?.trip?.id as string,
                );
              },
            },
            closeButton: true,
          });
          dispatch(setIsToastDisplayed(true));
          break;
        }
        break;
      }
      default:
        null;
    }
  }, [tripPollQuery?.data?.trip?.itineraryStatus]);

  useEffect(() => {
    dispatch(setSelectedTab(getSelectedTab(pathname.split("/")[2])));
  }, [pathname]);

  return (
    <main className="border-r w-1/6 h-screen fixed top-0">
      <section
        onClick={handleHomePage}
        className="flex gap-2 h-16 items-center border-b px-6 cursor-pointer"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-primary shadow-glow">
          <Sparkles
            strokeWidth="2.4"
            strokeLinecap="round"
            className="h-5 w-5 text-white"
          />
        </div>
        <div className=" flex justify-center flex-col leading-none">
          <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
            TripGenie
          </h2>
          <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
            AI
          </span>
        </div>
      </section>
      <p className="uppercase font-semibold text-[11px] px-9 tracking-widest pt-6 pb-3 text-gray-500">
        Workspace
      </p>
      <div className="flex flex-col justify-between">
        <section className="px-4 flex flex-col gap-2">
          {SIDE_BAR_OPTIONS.map((option) => (
            <GradintWrapper
              selected={option.name === selctedTab}
              key={option.name}
              option={option}
              onClick={() => handleOptionSelect(option.name)}
            />
          ))}
        </section>

        <section className="absolute bottom-0 mb-7 flex flex-col gap-5">
          <div className="rounded-2xl border border-border bg-linear-to-br from-white to-accent p-4 shadow-sm m-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Pro
            </div>
            <p className="mt-2 text-sm font-medium">
              Unlock unlimited AI trips
            </p>
            <p className="mt-1 text-xs  text-muted-foreground leading-snug">
              Advanced budgets, weather &amp; customer support.
            </p>
            <button className="mt-3 w-full rounded-lg bg-gradient-primary px-3 py-2 text-xs font-semibold text-white shadow-sm">
              Upgrade Plan
            </button>
          </div>

          <div
            onClick={handleLogout}
            className="flex items-center gap-2 ml-7 text-sm text-muted-foreground cursor-pointer hover:text-sidebar-accent-foreground"
          >
            <IconWrapper
              IconName={LogOut}
              style={{
                color: "var(--muted-foreground)",
                height: "17px",
                width: "17px",
              }}
            />
            <span className="text-xs">Sign out</span>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Sidebar;
