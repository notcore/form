"use server";

import { validateSubmission, type ActionState } from "@/lib/validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function hasValidPresentationSignature(file: File): Promise<boolean> {
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());

  if (file.name.toLowerCase().endsWith(".pptx")) {
    return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
  }

  const oleSignature = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
  return oleSignature.every((byte, index) => bytes[index] === byte);
}

export async function submitForm(formData: FormData): Promise<ActionState> {
  const name = String(formData.get("name") ?? "");
  const text = String(formData.get("text") ?? "");
  const fileEntry = formData.get("file");
  const file =
    fileEntry instanceof File && fileEntry.size > 0 ? fileEntry : null;

  // The client validates too, but the server is the source of truth.
  const errors = validateSubmission({ name, text, file });
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  if (file && !(await hasValidPresentationSignature(file))) {
    return {
      ok: false,
      errors: { file: "Isi file tidak cocok dengan format PPT atau PPTX." },
    };
  }

  const id = crypto.randomUUID();
  const extension = file?.name.toLowerCase().endsWith(".pptx") ? ".pptx" : ".ppt";
  const fileType = extension === ".pptx"
    ? "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    : "application/vnd.ms-powerpoint";
  const filePath = file ? `${id}${extension}` : null;
  let supabase: ReturnType<typeof createSupabaseServerClient> | null = null;
  let uploadedFile = false;

  try {
    supabase = createSupabaseServerClient();

    if (file && filePath) {
      const { error: uploadError } = await supabase.storage
        .from("submissions")
        .upload(filePath, file, { contentType: fileType, upsert: false });

      if (uploadError) {
        return {
          ok: false,
          errors: { form: "File belum bisa diunggah. Coba kirim lagi." },
        };
      }
      uploadedFile = true;
    }

    const { error: insertError } = await supabase.from("submissions").insert({
      id,
      name: name.trim(),
      text: text.trim() || null,
      file_path: filePath,
      file_name: file?.name ?? null,
      file_size: file?.size ?? null,
      file_type: file ? fileType : null,
    });

    if (insertError) {
      if (uploadedFile && filePath) {
        try {
          await supabase.storage.from("submissions").remove([filePath]);
        } catch {
          // The database insert error is the useful message for the submitter.
        }
      }
      return {
        ok: false,
        errors: { form: "Data belum bisa disimpan. Coba kirim lagi." },
      };
    }

    return {
      ok: true,
      message: `Terima kasih, ${name.trim()}. Formulir berhasil dikirim.`,
    };
  } catch (error) {
    console.error("Submission action failed:", error);
    if (uploadedFile && filePath && supabase) {
      try {
        await supabase.storage.from("submissions").remove([filePath]);
      } catch {
        // Keep the original failure response even if file cleanup also fails.
      }
    }
    return {
      ok: false,
      errors: { form: "Pengiriman belum berhasil. Coba lagi sebentar." },
    };
  }
}
