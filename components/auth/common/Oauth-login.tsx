"use client";

import { appToast } from "@/components/ui/toaster";
import { appToastError } from "@/lib/errors/toast-error";
import { authExchange } from "@/services/client/auth.client";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const Oauth = () => {
  const { data: session, status } = useSession();
  const [isOauthActive, setIsOauthActive] = useState(false);
  const router = useRouter();

  const isExchanging = useRef(false);

  useEffect(() => {
    const exchangeSession = async () => {
      if (
        status !== "authenticated" ||
        session?.provider !== "google" ||
        isExchanging.current
      ) {
        return;
      }

      isExchanging.current = true;

      try {
        const response = await authExchange();
        appToast.success({
          title: response.message,
        });
        router.replace("/dashboard");
      } catch (error) {
        console.error("Google authentication failed:", error);
        appToastError("Google authentication failed");
      } finally {
        isExchanging.current = false;
        setIsOauthActive(false);
      }
    };

    if (isOauthActive) {
      exchangeSession();
    }
  }, [session, status, router, isOauthActive]);

  const handleGoogleLogin = () => {
    setIsOauthActive(true);
    signIn("google", {
      callbackUrl: "/login",
    });
  };

  return (
    <>
      <div className="flex items-center gap-4 py-4">
        <button
          onClick={handleGoogleLogin}
          type="button"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-input bg-card text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-accent w-full"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.5c-.24 1.4-1.7 4.1-5.5 4.1-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.4 12 2.4 6.9 2.4 2.8 6.5 2.8 11.6S6.9 20.8 12 20.8c6.9 0 9.5-4.9 9.5-9.4 0-.6-.1-1.1-.2-1.6H12z"
            ></path>
          </svg>
          Google
        </button>
        <button
          type="button"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-input bg-card text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-accent w-full"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M16.365 1.43c0 1.14-.417 2.222-1.114 3.03-.75.87-1.973 1.55-3.166 1.46-.14-1.1.41-2.24 1.09-2.98.77-.85 2.06-1.5 3.19-1.51zM20.5 17.15c-.55 1.26-.82 1.82-1.53 2.94-.99 1.55-2.4 3.48-4.14 3.49-1.55.02-1.95-1-4.06-.99-2.1.01-2.55 1.01-4.1.99-1.74-.02-3.07-1.76-4.06-3.31C-.02 16.66-.31 11.4 2.02 8.6c1.5-1.8 3.87-2.86 6.09-2.86 2.26 0 3.68 1.23 5.55 1.23 1.82 0 2.92-1.24 5.54-1.24 1.98 0 4.09 1.08 5.59 2.94-4.91 2.7-4.11 9.7 1.71 8.48z"></path>
          </svg>
          Apple
        </button>
      </div>
      <div className="flex items-center">
        <hr className="border flex-1" />
        <span className="px-4 text-[0.75rem] uppercase tracking-wider text-muted-foreground">
          OR WITH EMAIL
        </span>
        <hr className="border flex-1" />
      </div>
    </>
  );
};

export default Oauth;
