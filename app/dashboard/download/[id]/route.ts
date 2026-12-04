import { NextResponse, type NextRequest } from "next/server";
import {
  DASHBOARD_SESSION_COOKIE,
  isDashboardSessionValid,
} from "@/lib/dashboard-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type DownloadRouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: DownloadRouteContext) {
  if (
    !isDashboardSessionValid(
      request.cookies.get(DASHBOARD_SESSION_COOKIE)?.value,
      process.env.DASHBOARD_PASSWORD,
    )
  ) {
    return new NextResponse("Tidak diizinkan.", {
      status: 401,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const { id } = await context.params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return new NextResponse("File tidak ditemukan.", { status: 404 });
  }

  try {
    const supabase = createSupabaseServerClient();
    const { data: submission, error: queryError } = await supabase
      .from("submissions")
      .select("file_path, file_name")
      .eq("id", id)
      .maybeSingle();

    if (queryError || !submission?.file_path || !submission.file_name) {
      return new NextResponse("File tidak ditemukan.", {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    }

    const { data, error } = await supabase.storage
      .from("submissions")
      .createSignedUrl(submission.file_path, 60, { download: submission.file_name });

    if (error || !data?.signedUrl) {
      return new NextResponse("File belum bisa diunduh.", {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    }

    return NextResponse.redirect(data.signedUrl, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return new NextResponse("File belum bisa diunduh.", {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
