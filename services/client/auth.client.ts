import { User } from "@/lib/generated/prisma/client";
import { api } from "@/utils/api";
import { LoginInput, RegisterInput } from "@/validators/auth.schema";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  credits: number;
  plan: string;
  isProfileUpdated: boolean;
}

interface AuthResponse {
  message: string;
  user: AuthUser;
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

export async function updateUserById(data:any){
  return api("/api/user" , {
    method:'PATCH',
    body:JSON.stringify(data)
  })
}