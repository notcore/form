"use server";

import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  createDashboardSession,
  DASHBOARD_SESSION_COOKIE,
  DASHBOARD_SESSION_MAX_AGE,
} from "@/lib/dashboard-auth";

export type DashboardLoginState = {
  error: string | null;
};

export async function loginDashboard(
  _previousState: DashboardLoginState,
  formData: FormData,
): Promise<DashboardLoginState> {
  const configuredPassword = process.env.DASHBOARD_PASSWORD;
  if (!configuredPassword) {
    return { error: "DASHBOARD_PASSWORD belum diisi di env." };
  }

  const suppliedPassword = Buffer.from(String(formData.get("password") ?? ""));
  const expectedPassword = Buffer.from(configuredPassword);
  const matches =
    suppliedPassword.length === expectedPassword.length &&
    timingSafeEqual(suppliedPassword, expectedPassword);

  if (!matches) return { error: "Password salah. Coba lagi." };

  const cookieStore = await cookies();
  cookieStore.set(
    DASHBOARD_SESSION_COOKIE,
    createDashboardSession(configuredPassword),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/dashboard",
      maxAge: DASHBOARD_SESSION_MAX_AGE,
    },
  );

  redirect("/dashboard");
}

export async function logoutDashboard() {
  const cookieStore = await cookies();
  cookieStore.delete(DASHBOARD_SESSION_COOKIE);
  redirect("/dashboard");
}
