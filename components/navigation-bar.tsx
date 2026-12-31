"use client";

import { appToastError } from "@/lib/errors/toast-error";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";

import { logout } from "@/services/client/auth.client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { LogIn, LogOut, Sparkles } from "lucide-react";
import { persistor } from "@/redux/store";
import { cn } from "@/lib/utils";

interface registerProp {
  isRegister?: boolean;
  isLandingPage?: boolean;
}

const Navbar = ({
  isRegister = false,
  isLandingPage = false,
}: registerProp) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const redirect = searchParams.get("redirect");
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const user = useAppSelector((state) => state.auth.user);
  const isUserLoggedIn = Boolean(user);

  const ActionIcon = isUserLoggedIn ? LogOut  : LogIn;

  const loginLink = redirect
    ? `/login?redirect=${encodeURIComponent(redirect)}`
    : "/login";

  const registerLink = redirect
    ? `/register?redirect=${encodeURIComponent(redirect)}`
    : "/register";

  const handleLogin = () => {
    router.push("/login");
  };
  
  const handleHome = () => {
    router.push("/");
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
      
    } catch (error) {
      appToastError(error);
    }
  };

  return (
    <main className={cn(
      "sticky top-0 z-40 border-b border-border/60 glass-strong",
      isLandingPage ? "mt-0" : "mt-5"
    )}>
      <header className="mx-auto flex h-16 max-w-7xl items-center justify-between">
        <section
          onClick={handleHome}
          className="flex gap-2 h-16 items-center cursor-pointer"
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
        {isLandingPage ? (
          <button
            className=" cursor-pointer inline-flex items-center rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-transform hover:scale-[1.02]"
            onClick={isUserLoggedIn ? handleLogout :  handleLogin }
          >
            {isUserLoggedIn ? "Logout" : "Get started"}
            <ActionIcon className="h-4 w-4 ml-2" />
          </button>
        ) : isRegister ? (
          <p className="text-muted-foreground text-sm">
            Have an account?{" "}
            <Link href={loginLink} className="text-primary hover:underline">
              Sign in
            </Link>
          </p>
        ) : (
          <p className="text-muted-foreground text-sm">
            New to TripGenie?{" "}
            <Link href={registerLink} className="text-primary hover:underline">
              Create an account
            </Link>
          </p>
        )}
      </header>
    </main>
  );
};

export default Navbar;
