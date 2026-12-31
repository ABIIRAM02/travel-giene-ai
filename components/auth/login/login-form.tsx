"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { loginSchema, LoginInput } from "@/validators/auth.schema";
import Input from "../common/input";
import { login } from "@/services/client/auth.client";
import { useRouter, useSearchParams } from "next/navigation";
import { redirectDestination } from "@/utils/login-helper";
import { appToastError } from "@/lib/errors/toast-error";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Lock, User } from "lucide-react";

const Loginform = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    try {
      await login(data);
      query.invalidateQueries({ queryKey: ["me"] });
      redirectDestination(searchParams, router);
    } catch (err) {
      appToastError(err);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col w-full gap-2 pt-2"
    >
      <Input
        placeholder="abii@gmail.com"
        label="Email"
        type="email"
        id="login-email"
        error={errors.email?.message}
        Icon={User}
        {...register("email")}
      />
      <Input
        placeholder="At least 8 characters"
        label="Password"
        type="password"
        id="login-password"
        error={errors.password?.message}
        Icon={Lock}
        {...register("password")}
      />

      <div className="flex text-gray-700 gap-2 mx-4 my-2 items-center">
        <input type="checkbox" />
        <p>Remember me for 30 days</p>
      </div>
      <button
        disabled={isSubmitting}
        className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-foreground text-sm font-medium text-background shadow-sm transition-transform hover:scale-[1.01] cursor-pointer"
      >
        <span>Sign in</span>
        <ArrowRight className="transition-transform group-hover:translate-x-0.5 h-4 w-4" />
      </button>
      <span className="text-xs fixed bottom-7 ml-24">
        © 2026 TripGenie AI. All rights reserved.
      </span>
    </form>
  );
};

export default Loginform;
