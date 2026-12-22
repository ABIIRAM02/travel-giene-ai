"use client";

import { useTransactionFetch } from "@/hooks/use-transaction-fetch";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { purchaseCredits } from "@/services/client/purchase.client";
import { MORE_CREDITS } from "@/utils/constants";
import { Coins } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { appToast } from "../ui/toaster";
import { setStripeSessionId } from "@/redux/slices/credit.slice";
import BillingModal from "./billing-modal";

const MoreCredits = () => {
  const dispatch = useAppDispatch();
  const previousId = useAppSelector((state) => state.credits.stripeSessionId);

  const searchParams = useSearchParams();
  const session_id = searchParams.get("stripe_session_id") as string;

  const { data, isPending, isError }: any = useTransactionFetch(session_id);

  const [selectedPack, setSelectedPack] = useState<{
    title: string;
    description: string;
    action: string | null;
    actionText: string;
  } | null>(null);

  const handleDialog = (pack: any) => {
    setSelectedPack({
      title: `Buy ${pack.credits} Credits`,
      description: `Top up your balance with ₹${pack.price} to keep generating AI itineraries. Credits never expire.`,
      action:pack.packName,
      actionText: "Buy credits",
    });
  };

  const handleBuyMore = async (packName: string) => {
    const uniqueIdForEveryReq = crypto.randomUUID();
    const response = await purchaseCredits(
      "credit-purchase-" + uniqueIdForEveryReq,
      packName.toLocaleUpperCase(),
    );

    window.location.href = response.checkoutUrl;
  };

  useEffect(() => {
    if (data?.status === "COMPLETED" && (!!session_id && session_id !== previousId)) {
      dispatch(setStripeSessionId(session_id));

      appToast.success({
        title: "Credits added to your account",
        description: `${data.transaction.creditChanges} credits have been added to your balance.`,
        closeButton: true,
      });
    }
  }, [data, session_id, previousId, dispatch]);

  return (
    <section className="mt-5 flex flex-col gap-3" id="purchanse-credits-section">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl ">Need More Credits?</h2>
        <p className="text-muted-foreground">
          Purchase additional credits whenever you need them. Your purchased
          credits never expire.
        </p>
      </div>

      <section className="flex gap-4">
        {MORE_CREDITS.map((pack) => (
          <article className="rounded-2xl border border-border bg-card p-5 shadow-sm w-1/3">
            <div className="flex items-start justify-between border-b border-border pb-4 mb-4">
              <div className="flex flex-col gap-1">
                <h2 className="text-sm">{pack.packName} Pack</h2>
                <h2 className="text-3xl">{pack.credits}</h2>
                <p className="text-xs text-muted-foreground">
                  credits · never expire
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-chart-2/10 text-chart-2">
                <Coins className="h-5 w-5" />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <h2 className="text-2xl">₹{pack.price}</h2>
              <button
                onClick={() => handleDialog(pack)}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 bg-gradient-primary text-primary-foreground shadow h-8 px-3 text-xs rounded-lg"
              >
                Buy Now
              </button>
            </div>
          </article>
        ))}
      </section>

      <BillingModal
        selectedInfo={selectedPack}
        setSelectedInfo={setSelectedPack}
        handleOnconfirm={handleBuyMore}
      />

    </section>
  );
};

export default MoreCredits;
