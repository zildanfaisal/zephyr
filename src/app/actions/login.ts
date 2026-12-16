"use server";

import { CredentialsSignin } from "next-auth";
import { signIn } from "@/auth";
import { loginSchema } from "@/lib/auth-schema";

export type LoginActionState = {
  error?: string;
};

export async function loginAction(
  _previousState: LoginActionState | undefined,
  formData: FormData,
): Promise<LoginActionState> {
  const parsedCredentials = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsedCredentials.success) {
    return { error: "Masukkan email dan password yang valid." };
  }

  try {
    await signIn("credentials", {
      ...parsedCredentials.data,
      redirectTo: "/admin",
    });
  } catch (error) {
    if (error instanceof CredentialsSignin) {
      return { error: "Email atau password salah, atau percobaan terlalu banyak." };
    }

    throw error;
  }

  return { error: "Login tidak berhasil. Silakan coba lagi." };
}
