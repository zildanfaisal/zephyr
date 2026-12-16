import "server-only";
import { compare, hash } from "bcrypt";
import Credentials from "next-auth/providers/credentials";
import NextAuth from "next-auth";
import { prisma } from "@/lib/db";
import { loginSchema } from "@/lib/auth-schema";
import {
  clearLoginAttempts,
  registerLoginAttempt,
} from "@/lib/login-rate-limit";

let dummyPasswordHash: Promise<string> | undefined;

function getDummyPasswordHash(): Promise<string> {
  dummyPasswordHash ??= hash("zephyr-invalid-login-password", 12);
  return dummyPasswordHash;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  pages: {
    signIn: "/admin/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const parsedCredentials = loginSchema.safeParse(credentials);

        if (!parsedCredentials.success) {
          return null;
        }

        const { email, password } = parsedCredentials.data;

        if (!registerLoginAttempt(email)) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email },
        });
        const passwordHash = user?.passwordHash ?? (await getDummyPasswordHash());
        const passwordMatches = await compare(password, passwordHash);

        if (!user || !passwordMatches) {
          return null;
        }

        clearLoginAttempts(email);

        return {
          id: String(user.id),
          name: user.name,
          email: user.email,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
      }

      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }

      return session;
    },
  },
});
