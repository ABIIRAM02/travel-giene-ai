"use client";

import { ReactNode, useEffect } from "react";
import useAuthUser from "@/hooks/use-auth-user";

const AuthProvider = ({ children }: { children: ReactNode }) => {
  
  const {isLoading} = useAuthUser();

  return <div>{isLoading ? <span>Loading</span> : children}</div>;
};

export default AuthProvider;
