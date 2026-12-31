import { useAppDispatch } from "@/redux/hooks";
import { setUser } from "@/redux/slices/auth.slice";
import { getCurrentUser } from "@/services/client/auth.client";
import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";

const useAuthUser = () => {
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const enabled = !["/login", "/register", "/"].includes(pathname);


  return useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const { user } = await getCurrentUser();

      dispatch(setUser(user));

      return user;
    },
    enabled,
    staleTime: Infinity,
  });
};
export default useAuthUser;
