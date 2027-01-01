import GradintWrapper from "../ui/gradient-wrapper";
import { Sparkles } from "lucide-react";
import { Greeting } from "./greet-user";
import DashboardCards from "./dashboard-cards";
import RecentActivity from "./recent-activity";
import RecentTrips from "./recent-trips";

const Dashboard = () => {
  const option = {
    icon: Sparkles,
    name: "Plan a new trip",
  };

  return (
    <main className="flex flex-col gap-8">
      <div className="flex justify-between items-end  border-red-600">
        <Greeting />
        <GradintWrapper classname="text-sm" option={option} />
      </div>

      <DashboardCards />

      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-base font-semibold tracking-tight">Favourite trips</h3>
        <button className="text-sm text-primary hover:underline">View all</button>
      </div>

      <div className="mt-2 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-lg font-semibold tracking-tight">
              Recently generated trips
            </h3>
          </div>
            <RecentTrips />
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h3 className="mb-5 text-base font-semibold tracking-tight">
            Recent activity
          </h3>
          <RecentActivity />
        </div>
      </div>
    </main>
  );
};

export default Dashboard;
