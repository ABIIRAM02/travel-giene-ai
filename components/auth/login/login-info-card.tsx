
import { ImageWithFallback } from "@/components/ui/custom/image-with-fallback";

const LoginInfoCard = () => {
  return (
    <main className="order-2 relative hidden lg:block">
      <ImageWithFallback
        sizes="100%"
        className="absolute h-full w-full object-cover"
        src="/images/signin.jpg"
        alt="login wallpaper"
        fill
      />

      <div className="absolute inset-0 bg-linear-to-t from-stone-950/80 via-stone-900/25 to-transparent" />

      <div className="relative flex h-full flex-col justify-end p-12 text-white">
        <div className="max-w-md rounded-3xl bg-white/10 p-6 backdrop-blur-xl ring-1 ring-white/20">
          <p className="text-sm/relaxed text-white/90">
            "TripGenie planned a 10-day Goa trip in under a minute, along with the weather info. Genuinely magical."
          </p>
          <div className="mt-4 flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-white/20 ring-1 ring-white/30"></div>
            <div>
              <div className="text-sm font-medium">Abi Ram</div>
              <div className="text-xs text-white/70">
                Software Engineer, Bengaluru
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default LoginInfoCard;
