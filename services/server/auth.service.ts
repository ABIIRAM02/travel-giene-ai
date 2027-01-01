import { prisma } from "@/lib/prisma";
import { comparePassword, hashPassword } from "@/lib/password";
import type { LoginInput, RegisterInput } from "@/validators/auth.schema";
import { ConflictError } from "@/lib/errors/conflict-error";
import { UnauthorisedError } from "@/lib/errors/unauthorised-error";
import { FREE_ALLOCATION_CREDITS } from "@/utils/constants";
import { CreditTransactionType } from "@/lib/generated/prisma/enums";
import { createActivity } from "./activity.service";

export async function registerUser(data: RegisterInput) {
  // Check if email already exists
  const existingUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  if (existingUser) {
    throw new ConflictError("Email already exists");
  }

  // Hash password
  const hashedPassword = await hashPassword(data.password);

  // Create user and allocate initial credits atomically
  const user = await prisma.$transaction(async (tx) => {
    const createdUser = await tx.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
      },
    });

    // Allocate free registration credits
    const updatedUser = await tx.user.update({
      where: {
        id: createdUser.id,
      },
      data: {
        subscriptionCredits: {
          increment: FREE_ALLOCATION_CREDITS,
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        plan: true,
        subscriptionCredits: true,
        purchasedCredits: true,
        createdAt: true,
      },
    });

    await createActivity({
      userId : createdUser.id,
      type: "SUBSCRIPTION",
      title: "Registeration",
      subtitle: `10 initial credits`,
    });

    // Record credit allocation
    await tx.creditTransaction.create({
      data: {
        userId: createdUser.id,
        creditChanges: FREE_ALLOCATION_CREDITS,
        amount: 0,
        type: CreditTransactionType.REGISTRATION,
        description: "Free Registration Credits",
        referenceId: `free-registration:${createdUser.id}`,
        subscriptionDelta: FREE_ALLOCATION_CREDITS,
        purchasedDelta: 0,
      },
    });

    return updatedUser;
  });

  return user;
}

export async function loginUser(data: LoginInput) {
  // Check if email already exists
  const user = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  if (!user) {
    throw new UnauthorisedError("Email or password is not correct");
  }

  if (!user.password) {
    throw new UnauthorisedError("Email or password is not correct");
  }

  // compare password
  const isPasswordValid = await comparePassword(data.password, user.password);

  if (!isPasswordValid) {
    throw new UnauthorisedError("Email or password is not correct");
  }

  // Return created user
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    plan: user.plan,
    subscriptionCredits: user.subscriptionCredits,
    purchasedCredits: user.purchasedCredits,
  };
}

export async function findOrCreateGoogleUser(data: {
  googleId: string;
  email: string;
  name: string;
}) {
  // 1. Check whether Google account already exists
  const existingGoogleUser = await prisma.user.findUnique({
    where: {
      googleId: data.googleId,
    },
  });

  if (existingGoogleUser) {
    return existingGoogleUser;
  }

  // 2. Check whether email already exists
  const existingEmailUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  if (existingEmailUser) {
    // Link Google account to existing user
    return prisma.user.update({
      where: {
        id: existingEmailUser.id,
      },
      data: {
        googleId: data.googleId,
      },
    });
  }

  // 3. Create new user and allocate credits atomically
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: data.name,
        email: data.email,
        googleId: data.googleId,
        subscriptionCredits: FREE_ALLOCATION_CREDITS,
      },
    });

    await tx.creditTransaction.create({
      data: {
        userId: user.id,
        creditChanges: FREE_ALLOCATION_CREDITS,
        amount: 0,
        type: CreditTransactionType.REGISTRATION,
        description: "Free Registration Credits",
        referenceId: `free-registration:${user.id}`,
        subscriptionDelta: FREE_ALLOCATION_CREDITS,
        purchasedDelta: 0,
      },
    });

    return user;
  });
}
