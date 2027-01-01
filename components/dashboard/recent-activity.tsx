"use client";

import { useRecentActivityFetch } from "@/hooks/use-activity-fetch";
import { getRelativeTime } from "@/lib/relative-time-helper";

const RecentActivity = () => {
  const { data, isFetching }: any = useRecentActivityFetch(1);

  if (isFetching) return;

  const {
    recentActivity: { activities },
  } = data;

  return (
    <ul className="space-y-5 border-l border-border pl-5">
      {activities.map((activity: any) => (
        <li className="relative">
          <span className="absolute -left-6.5 top-1 flex h-3 w-3 items-center justify-center rounded-full border-2 border-background bg-primary __web-inspector-hide-shortcut__"></span>
          <div className="text-sm font-medium">{activity.title}</div>
          <div className="text-xs text-muted-foreground">
            {activity.subtitle}
          </div>
          <div className="mt-1 text-[11px] text-muted-foreground/70">
            {getRelativeTime(activity.createdAt)}
          </div>
        </li>
      ))}
    </ul>
  );
};

export default RecentActivity;
