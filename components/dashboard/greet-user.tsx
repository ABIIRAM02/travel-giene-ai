"use client";

import { useAppSelector } from "@/redux/hooks";
import { getTimeBasedGreeting } from "@/utils/helpers";
import { useEffect, useState } from "react";

interface GreetingProps {
  name?: string;
}

export function Greeting({ name }: GreetingProps) {
  const user = useAppSelector((state) => state.auth.user);
  const [greeting, setGreeting] = useState<string>("");

  useEffect(() => {
    setGreeting(getTimeBasedGreeting(user?.name as string));
  }, []);

  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-3xl font-semibold tracking-tight">{greeting}</h2>
      <p className="text-gray-500">
        You have {" "}
        {(user?.subscriptionCredits as number) +
          (user?.purchasedCredits as number)}{" "}
        AI credits ready to spend.
      </p>
    </div>
  );
}
