import { User } from "@/lib/generated/prisma/client";
import { api } from "@/utils/api";
import { profileSelect } from "@/utils/types";
import { LoginInput, RegisterInput } from "@/validators/auth.schema";

interface AuthResponse {
  message: string;
  user: profileSelect;
}

export async function login(data: LoginInput) {
  return api<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function registerAPI(data: RegisterInput) {
  return api<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function logout() {
  return api<{ message: string }>("/api/auth/logout", {
    method: "POST",
  });
}

export async function getCurrentUser() {
  return api<AuthResponse>("/api/auth/me", {
    method: "GET",
  });
}

export async function updateUserById(data: any) {
  return api("/api/user", {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteUser() {
  return api(`/api/user`, {
    method: "DELETE",
  });
}

export async function authExchange() {
  return api<{ message: string }>("/api/auth/exchange", {
    method: "POST",
  });
}
