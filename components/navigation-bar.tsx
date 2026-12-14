"use client";

import { appToastError } from "@/lib/errors/toast-error";
import { useAppDispatch } from "@/redux/hooks";
import { clearUser } from "@/redux/slices/auth.slice";
import { clearTripsData } from "@/redux/slices/trip.slice";
import { clearGenerateItineraryForId } from "@/redux/slices/itinerary.slice";
import { clearCreditsState } from "@/redux/slices/credit.slice";
import { logout } from "@/services/client/auth.client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

interface registerProp {
  isRegister?: boolean;
  isLandingPage?: boolean;
}

const Navbar = ({ isRegister = false, isLandingPage = false }: registerProp) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const redirect = searchParams.get("redirect");
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  const loginLink = redirect
    ? `/login?redirect=${encodeURIComponent(redirect)}`
    : "/login";

  const registerLink = redirect
    ? `/register?redirect=${encodeURIComponent(redirect)}`
    : "/register";

  const handleLogout = async () => {
    try {
      await logout();

      dispatch(clearUser());
      dispatch(clearTripsData());
      dispatch(clearGenerateItineraryForId());
      dispatch(clearCreditsState());

      queryClient.clear(); // removes all queries and mutations

      router.replace("/login");
    } catch (error) {
      appToastError(error)
    }
  };

  return (
    <main className="py-4">
      <div className="flex justify-between items-center">
        <p>TravelGenie</p>
        {isLandingPage ? (
          <button className="cursor-pointer" onClick={handleLogout}>
            Logout
          </button>
        ) : isRegister ? (
          <p>
            Have account?{" "}
            <Link href={loginLink} className="text-blue-500">
              Sign in
            </Link>
          </p>
        ) : (
          <p>
            New to TravelGenie?{" "}
            <Link href={registerLink} className="text-blue-500">
              Create an account
            </Link>
          </p>
        )}
      </div>
    </main>
  );
};

export default Navbar;
