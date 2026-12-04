import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { cookies } from "next/headers";
import DashboardPasswordModal from "@/components/dashboard-password-modal";
import { logoutDashboard } from "@/app/dashboard/actions";
import {
  DASHBOARD_SESSION_COOKIE,
  isDashboardSessionValid,
} from "@/lib/dashboard-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatBytes } from "@/lib/validation";

type SubmissionRow = {
  id: string;
  name: string;
  text: string | null;
  file_path: string | null;
  file_name: string | null;
  file_size: number | null;
  created_at: string;
};

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-dvh bg-white px-5 py-8 text-black sm:px-8 sm:py-12">
          Memuat dashboard…
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  await connection();
  const cookieStore = await cookies();
  const dashboardPassword = process.env.DASHBOARD_PASSWORD;
  const isAuthenticated = isDashboardSessionValid(
    cookieStore.get(DASHBOARD_SESSION_COOKIE)?.value,
    dashboardPassword,
  );

  if (!isAuthenticated) {
    return (
      <main className="min-h-dvh bg-white text-black">
        <DashboardPasswordModal passwordConfigured={Boolean(dashboardPassword)} />
      </main>
    );
  }

  let submissions: SubmissionRow[] = [];
  let loadFailed = false;

  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("submissions")
      .select("id, name, text, file_path, file_name, file_size, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      loadFailed = true;
    } else {
      submissions = data as SubmissionRow[];
    }
  } catch {
    loadFailed = true;
  }

  return (
    <main className="min-h-dvh bg-white px-5 py-8 text-black sm:px-8 sm:py-12">
      <div className="mx-auto w-full max-w-7xl">
        <nav
          aria-label="Navigasi halaman"
          className="flex items-center justify-between border-b border-black/15 pb-4"
        >
          <span className="text-sm font-medium">Kelompok 4</span>
          <div className="flex gap-5 text-sm">
            <Link
              href="/"
              className="text-black underline underline-offset-4 hover:text-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              Kembali ke form
            </Link>
            <form action={logoutDashboard}>
              <button
                type="submit"
                className="text-black underline underline-offset-4 hover:text-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                Keluar
              </button>
            </form>
          </div>
        </nav>

        <header className="py-8">
          <h1 className="text-3xl font-semibold">Pengiriman</h1>
          <p className="mt-2 text-sm text-black/60">
            Nama, teks, dan file yang dikirim melalui formulir.
          </p>
        </header>

        {loadFailed ? (
          <p role="alert" className="border-l-2 border-black px-3 py-2 text-sm">
            Data belum bisa dimuat. Pastikan migrasi Supabase sudah dijalankan.
          </p>
        ) : submissions.length === 0 ? (
          <p className="border-t border-black/15 py-4 text-sm text-black/65">
            Belum ada kiriman.
          </p>
        ) : (
          <section aria-label="Daftar pengiriman" className="overflow-x-auto border border-black/15">
            <table className="w-full min-w-[850px] border-collapse text-left text-sm">
              <caption className="sr-only">Daftar pengiriman formulir</caption>
              <thead>
                <tr className="border-b border-black/15 text-black/70">
                  <th scope="col" className="px-4 py-3 font-medium">ID</th>
                  <th scope="col" className="px-4 py-3 font-medium">Nama</th>
                  <th scope="col" className="px-4 py-3 font-medium">Teks</th>
                  <th scope="col" className="px-4 py-3 font-medium">File</th>
                  <th scope="col" className="px-4 py-3 font-medium">Waktu kirim</th>
                  <th scope="col" className="px-4 py-3 font-medium"><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission) => (
                  <tr key={submission.id} className="border-b border-black/10 align-top last:border-b-0">
                    <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-black/55">
                      {submission.id}
                    </td>
                    <th scope="row" className="whitespace-nowrap px-4 py-4 text-left font-medium">
                      {submission.name}
                    </th>
                    <td className="max-w-sm px-4 py-4 leading-5 text-black/70">
                      {submission.text || <span className="text-black/50">—</span>}
                    </td>
                    <td className="px-4 py-4">
                      {submission.file_path && submission.file_name ? (
                        <span className="block min-w-44">
                          <span className="block max-w-52 truncate" title={submission.file_name}>
                            {submission.file_name}
                          </span>
                          {submission.file_size !== null ? (
                            <span className="mt-1 block text-xs text-black/55">
                              {formatBytes(submission.file_size)}
                            </span>
                          ) : null}
                        </span>
                      ) : (
                        <span className="text-black/50">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-black/65">
                      {dateFormat.format(new Date(submission.created_at))}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      {submission.file_path ? (
                        <Link
                          href={`/dashboard/download/${submission.id}`}
                          className="text-black underline underline-offset-4 hover:text-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                        >
                          Unduh
                        </Link>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </main>
  );
}
