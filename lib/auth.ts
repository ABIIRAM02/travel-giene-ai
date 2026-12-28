import type { NextAuthOptions } from "next-auth";
import Google from "next-auth/providers/google";

import { findOrCreateGoogleUser } from "@/services/server/auth.service";
import { prisma } from "./prisma";

export const authOptions: NextAuthOptions = {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  secret: process.env.AUTH_SECRET,

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider !== "google") {
        return false;
      }

      const googleProfile = profile as {
        email_verified?: boolean;
      };

      if (
        !googleProfile?.email_verified ||
        !user.email ||
        !account.providerAccountId
      ) {
        return false;
      }

      await findOrCreateGoogleUser({
        googleId: account.providerAccountId,
        email: user.email,
        name: user.name ?? user.email.split("@")[0],
      });

      return true;
    },

    async jwt({ token, account }) {
      // Only populate these during initial Google sign-in.
      if (account?.provider === "google") {
        const user = await prisma.user.findUnique({
          where: {
            googleId: account.providerAccountId,
          },
          select: {
            id: true,
          },
        });

        if (!user) {
          throw new Error("Google user not found");
        }

        token.userId = user.id;
        token.provider = "google";
      }

      return token;
    },

    async session({ session, token }:any) {
      if (session.user) {
        session.user.id = token.userId;
        session.provider = token.provider;
      }

      return session;
    },
  },
};
