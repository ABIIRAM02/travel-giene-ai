"use client";

import { ReactNode, useEffect } from "react";
import useAuthUser from "@/hooks/use-auth-user";

const AuthProvider = ({ children }: { children: ReactNode }) => {
  
  const {isError} = useAuthUser();

  return <div>{isError ? "Something went wrong" : children}</div>;
};

export default AuthProvider;
