import { deleteTripById } from "@/services/client/trip.client";
import { useRouter } from "next/navigation";
import { appToast } from "../ui/toaster";
import { Trash2 } from "lucide-react";
import { tripSelect } from "@/utils/types";
import { useQueryClient } from "@tanstack/react-query";
import {
  abortGenerateItinerary,
  useGenerateItinerary,
} from "@/hooks/use-generate-itinerary";
import Image from "next/image";
import { clearGenerateItineraryForId } from "@/redux/slices/itinerary.slice";
import { useAppDispatch } from "@/redux/hooks";
import { ImageWithFallback } from "../ui/custom/image-with-fallback";

interface itineraryProps {
  tripData: tripSelect;
}

const ItineraryCard = ({ tripData }: itineraryProps) => {
  const { destination, travelGroup, id, itineraryStatus, ...imageData } =
    tripData;

  const queryClient = useQueryClient();
  const generateMutation = useGenerateItinerary();
  const router = useRouter();

  const dispatch = useAppDispatch();

  const handleOpenItinerary = () => {
    router.push(`/dashboard/my-trips/${id}`);
  };

  const handleRetry = () => {
    generateMutation.mutate(id);
  };

  const handleCancelItinerary = () => {
    abortGenerateItinerary(id);
  };

  const handleTripDelete = async () => {
    const { message } = await deleteTripById(id);
    dispatch(clearGenerateItineraryForId());
    queryClient.invalidateQueries({ queryKey: ["trips"] });
    appToast.success({
      title: message,
      closeButton: true,
    });
  };

  const isGenerating = itineraryStatus === "GENERATING";

  const handleClick = () => {
    if (itineraryStatus === "COMPLETED") return handleOpenItinerary();
    if (itineraryStatus === "FAILED") return handleRetry();
    if (isGenerating) return handleCancelItinerary();
  };

  // if (!imageData.thumbnailUrl) return;

  return (
    <section className="w-full shrink-0 rounded-2xl flex flex-col h-80 hover-lift md:w-[calc((100%-3rem)/3)] border border-border bg-card group ">
      <div className="h-48 border rounded-t-2xl relative bg-sidebar-accent overflow-hidden">
        <div className="absolute z-2 h-full w-full bg-linear-to-t from-black/55 via-black/10 to-transparent" />
        <ImageWithFallback
          src={imageData.thumbnailUrl}
          alt={`${destination} image`}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="calc((100% - 3rem) / 3)"
          loading="lazy"
        />
        <div className="absolute right-5 top-5 z-10">
          <button
            type="button"
            aria-label="Delete trip"
            title="Delete trip"
            onClick={handleTripDelete}
            className="glass group/delete flex h-8 w-8 items-center justify-center rounded-full cursor-pointer transition-colors hover:bg-destructive/90 hover:border-destructive hover:text-white"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <span className="absolute bottom-3 font-semibold px-5 text-white z-10">
          {destination}
        </span>
      </div>
      <div className="flex-1 border rounded-b-2xl p-4 flex flex-col justify-between">
        <span className="text-center">{travelGroup}</span>
        <button
          type="button"
          disabled={itineraryStatus === "PENDING"}
          onClick={handleClick}
          className={`p-3 group font-semibold rounded-full w-full cursor-pointer transition-colors ${
            isGenerating
              ? "bg-secondary hover:bg-red-500 hover:text-white"
              : "bg-secondary"
          }`}
        >
          <span className={isGenerating ? "group-hover:hidden" : ""}>
            {itineraryStatus === "COMPLETED"
              ? "Open itinerary"
              : itineraryStatus}
          </span>

          {isGenerating && (
            <span className="hidden group-hover:inline">Cancel</span>
          )}
        </button>
      </div>
    </section>
  );
};

export default ItineraryCard;
