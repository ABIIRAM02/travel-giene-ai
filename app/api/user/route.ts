import { NotFoundError } from "@/lib/errors/not-found-error";
import { prisma } from "@/lib/prisma";
import { updateUserData } from "@/services/server/user.service";
import { getAuthenticatedUserId } from "@/utils/auth-check";
import { NextRequest, NextResponse } from "next/server";

export const PATCH = async (request: NextRequest) => {
  try {
    const data = await request.json();

    const userId = await getAuthenticatedUserId();

    if (!userId) {
      throw new NotFoundError("User not found");
    }

    await updateUserData(userId, data);

    return NextResponse.json(
      {
        message: "Updated Successfully",
      },
      { status: 200 },
    );
  } catch (err) {
    console.log({ err });
    return NextResponse.json(
      {
        message: "Unable to update user",
      },
      { status: 500 },
    );
  }
};

export const DELETE = async (request: NextRequest) => {
  try {

    const userId = await getAuthenticatedUserId();

    if (!userId) {
      throw new NotFoundError("User not found");
    }

    await prisma.user.delete({
      where : {
        id: userId
      }
    });

    return NextResponse.json(
      {
        message: "Deleted Successfully",
      },
      { status: 200 },
    );
  } catch (err) {
    console.log({ err });
    return NextResponse.json(
      {
        message: "Unable to delete user",
      },
      { status: 500 },
    );
  }
};
