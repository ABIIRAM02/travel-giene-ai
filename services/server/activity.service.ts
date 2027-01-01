import { Prisma } from "@/lib/generated/prisma/client";
import { ActivityType } from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { activitySelect } from "@/lib/prisma-selects";

type CreateActivityParams = {
  userId: string;
  type: ActivityType;
  title: string;
  subtitle: string;
  metadata?: Prisma.InputJsonValue;
};

export async function createActivity({
  userId,
  type,
  title,
  subtitle,
  metadata,
}: CreateActivityParams) {
  try {
    return await prisma.activity.create({
      data: {
        userId,
        type,
        title,
        subtitle,
        metadata,
      },
    });
  } catch (error) {
    console.error("Failed to create activity:", error);
    return null;
  }
}

export async function getRecentActivity({
  userId,
  page,
  limit,
}: {
  userId: string;
  page: number;
  limit: number;
}) {
  const [activities, total] = await prisma.$transaction([
    prisma.activity.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: activitySelect,
    }),

    prisma.activity.count({
      where: { userId },
    }),
  ]);

  return {
    activities,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  };
}
