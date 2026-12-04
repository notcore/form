"use client";

import { useActionState } from "react";
import {
  loginDashboard,
  type DashboardLoginState,
} from "@/app/dashboard/actions";

const initialState: DashboardLoginState = { error: null };

export default function DashboardPasswordModal({
  passwordConfigured,
}: {
  passwordConfigured: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    loginDashboard,
    initialState,
  );

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/35 px-5">
      <section
        aria-labelledby="dashboard-password-title"
        aria-modal="true"
        className="w-full max-w-sm border border-black/20 bg-white p-6 text-black shadow-xl"
        role="dialog"
      >
        <h1 id="dashboard-password-title" className="text-xl font-semibold">
          Dashboard
        </h1>
        <p className="mt-2 text-sm text-black/65">
          Masukkan password untuk melihat kiriman.
        </p>

        {passwordConfigured ? (
          <form action={formAction} className="mt-5 space-y-4">
            <div>
              <label htmlFor="dashboard-password" className="mb-1.5 block text-sm font-medium">
                Password
              </label>
              <input
                id="dashboard-password"
                name="password"
                type="password"
                autoComplete="current-password"
                autoFocus
                required
                className="form-field w-full px-3 py-2.5 text-sm outline-none"
              />
            </div>

            {state.error ? (
              <p role="alert" aria-live="polite" className="text-sm text-black">
                {state.error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={pending}
              className="bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 disabled:opacity-60"
            >
              {pending ? "Memeriksa…" : "Buka dashboard"}
            </button>
          </form>
        ) : (
          <p role="alert" className="mt-5 border-l-2 border-black px-3 py-2 text-sm">
            Atur <code>DASHBOARD_PASSWORD</code> di env untuk membuka dashboard.
          </p>
        )}
      </section>
    </div>
  );
}
