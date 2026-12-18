import { NotFoundError } from "@/lib/errors/not-found-error";
import { CreditTransactionType } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { transactionSelect } from "@/lib/prisma-selects";

interface transactionsProps {
  userId: string;
  page: number;
  limit: number;
}

export const getTransactions = async ({
  userId,
  page = 1,
  limit = 50,
}: transactionsProps): Promise<{
  transactions: {
    id: string;
    type: CreditTransactionType;
    createdAt: Date;
    amount: number;
    description: string | null;
    subscriptionDelta: number;
    purchasedDelta: number;
  }[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new NotFoundError("User not found");
  }

  const [transactions, total] = await prisma.$transaction([
    prisma.creditTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: transactionSelect,
    }),

    prisma.creditTransaction.count({
      where: { userId },
    }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    transactions,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
};

export const getTransactionById = async (userId:string, stripeId:string) => {
  return prisma.creditTransaction.findUnique({
    where:{
      userId,
      referenceId: `stripe_session_id:${stripeId}`
    },
    select: transactionSelect
  })
}
