"use server";

import { validateSubmission, type ActionState } from "@/lib/validation";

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

  // TODO(fase 2): simpan { id, name, text, file } ke database dan storage privat.
  return {
    ok: true,
    message: `Terima kasih, ${name.trim()}. Formulir berhasil dikirim.`,
  };
}
