import InfoModal from "../ui/custom/info-modal";
import AvailablePlan from "./available-plan";
import CurrentPlan from "./current-plan";
import DiaplayCredits from "./display-credits";
import MoreCredits from "./more-credits";
import { Transaction } from "./transaction";

const Billing = () => {
  return (
    <main className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-3xl font-display">Your Plan & Credits</h2>
        <p className="text-gray-500">
          Manage your subscription, track your credits, and explore plans.
        </p>
      </div>

      <DiaplayCredits />

      <CurrentPlan />

      <AvailablePlan />

      <MoreCredits />

      <Transaction />

    </main>
  );
};

export default Billing;
