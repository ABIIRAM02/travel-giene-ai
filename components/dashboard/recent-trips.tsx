"use client";

import { useRecentTripsFetch } from "@/hooks/trips/use-recent-trips";
import { recentTripsSelect } from "@/utils/types";
import { ImageWithFallback } from "../ui/custom/image-with-fallback";
import { ArrowRight, Ellipsis } from "lucide-react";
import { getRelativeTime } from "@/lib/relative-time-helper";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAppDispatch } from "@/redux/hooks";
import { setTotalTrips } from "@/redux/slices/trip.slice";

const RecentTrips = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { data, isFetching } = useRecentTripsFetch();
  const { recentTrips, totalTrips }: any = data ?? {};

  const handleTripPageNavigation = () => {
    router.push("/dashboard/my-trips");
  };

  useEffect(() => {
    dispatch(setTotalTrips(totalTrips ?? 0));
  }, [dispatch, totalTrips]);

  if (isFetching) return;

  return (
    <section className="space-y-3">
      {recentTrips ? (
        recentTrips.map((trip: recentTripsSelect) => (
          <div className="flex items-center gap-6 rounded-xl p-2 transition-colors hover:bg-secondary/60">
            <ImageWithFallback
              alt={trip.title}
              loading="lazy"
              className=" rounded-xl object-fill h-full"
              src={trip.thumbnailUrl}
              width={76}
              height={56}
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{trip.title}</div>
              <div className="truncate text-xs text-muted-foreground">
                <span className="capitalize">{trip.travelGroup}</span> · ₹
                <span className="tabular-nums">
                  {Number(trip.budget).toLocaleString("en-IN")}
                </span>
              </div>
            </div>
            <span className="text-xs text-muted-foreground">
              {getRelativeTime(trip.createdAt)}
            </span>
          </div>
        ))
      ) : (
        <span className="text-sm text-muted-foreground flex items-center justify-center h-full">
          No data available
        </span>
      )}
      {totalTrips > 4 && (
        <button
          onClick={handleTripPageNavigation}
          className="text-sm text-primary cursor-pointer group flex hover:text-primary/80 justify-center items-center gap-2 mx-auto"
        >
          View all trips <ArrowRight className="h-4 w-4 " />
        </button>
      )}
    </section>
  );
};

export default RecentTrips;
