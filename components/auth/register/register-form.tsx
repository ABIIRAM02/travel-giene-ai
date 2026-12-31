"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Input from "../common/input";
import { RegisterInput, registerSchema } from "@/validators/auth.schema";
import { useForm } from "react-hook-form";
import { registerAPI } from "@/services/client/auth.client";
import { useRouter, useSearchParams } from "next/navigation";
import { redirectDestination } from "@/utils/login-helper";
import { appToastError } from "@/lib/errors/toast-error";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Lock, Mail, User } from "lucide-react";

const RegisterForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterInput) => {
    try {
      await registerAPI(data);
      query.invalidateQueries({ queryKey: ["me"] });
      redirectDestination(searchParams, router);
    } catch (error) {
      appToastError(error);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col w-full gap-2 pt-2"
    >
      <Input
        placeholder="Abiram"
        label="Full name"
        type="text"
        id="register-name"
        error={errors.name?.message}
        Icon={User}
        {...register("name")}
      />
      <Input
        placeholder="abii@gmail.com"
        label="Email"
        type="email"
        id="register-email"
        error={errors.email?.message}
        Icon={Mail}
        {...register("email")}
      />

      <Input
        placeholder="At least 8 characters"
        label="Password"
        type="password"
        id="register-password"
        error={errors.password?.message}
        Icon={Lock}
        {...register("password")}
      />
      <Input
        placeholder="********"
        label="Confirm password"
        type="password"
        id="register-confirm-password"
        error={errors.confirmPassword?.message}
        Icon={Lock}
        {...register("confirmPassword")}
      />

      <div className="flex text-gray-700 gap-2 mx-4 my-2 items-center">
        <input type="checkbox" />
        <p>
          I agree to the{" "}
          <span className="text-blue-400">tearms and condititons</span>
        </p>
      </div>
      <button
        disabled={isSubmitting}
        className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-foreground text-sm font-medium text-background shadow-sm transition-transform hover:scale-[1.01] cursor-pointer"
      >
        <span>Create Account</span>
        <ArrowRight className="transition-transform group-hover:translate-x-0.5 h-4 w-4" />
      </button>
    </form>
  );
};

export default RegisterForm;
