"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import type { ActionResult } from "@/types";

export async function registerAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the errors below",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await connectToDatabase();
    const emailLower = parsed.data.email.toLowerCase();
    const existing = await User.findOne({ email: emailLower });
    if (existing) {
      return {
        success: false,
        message: "An account with this email already exists",
        fieldErrors: { email: ["Email is already registered"] },
      };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 12);
    await User.create({
      name: parsed.data.name,
      email: emailLower,
      password: hashedPassword,
      role: "USER",
    });

    return {
      success: true,
      message: "Account created successfully! Please sign in.",
    };
  } catch {
    return {
      success: false,
      message: "Failed to create account. Please try again.",
    };
  }
}

export async function loginAction(
  email: string,
  password: string
): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({ email, password });
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid credentials format",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
    return { success: true, message: "Signed in successfully" };
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        success: false,
        message: "Invalid email or password",
      };
    }
    return {
      success: false,
      message: "Unable to sign in. Please try again.",
    };
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
