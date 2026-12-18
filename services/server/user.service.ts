import { NotFoundError } from "@/lib/errors/not-found-error";
import { prisma } from "@/lib/prisma";
import { userSelect } from "@/lib/prisma-selects";
import { stripe } from "@/lib/stripe";

export async function getUserById(userId: string) {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: userSelect,
  });

  if (!user) {
    throw new NotFoundError("User not found");
  }

  return user;
}

export async function updateUserData(userId: string, userData:any) {
  return await prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      ...userData,
    },
  });
}
