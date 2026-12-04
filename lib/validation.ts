export const LIMITS = {
  name: { max: 100 },
  text: { min: 50, max: 5000 },
  file: {
    maxBytes: 10 * 1024 * 1024,
    extensions: [".ppt", ".pptx"],
    accept:
      ".ppt,.pptx,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation",
  },
} as const;

export type FieldName = "name" | "file" | "text";

export type FieldErrors = Partial<Record<FieldName | "form", string>>;

export type SubmissionInput = {
  name: string;
  text: string;
  file: File | null;
};

export type ActionState = {
  ok: boolean;
  message?: string;
  errors?: FieldErrors;
};

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function validateFile(file: File | null): string | undefined {
  if (!file) return undefined;

  const lowerName = file.name.toLowerCase();
  const allowed = LIMITS.file.extensions.some((extension) =>
    lowerName.endsWith(extension),
  );

  if (!allowed) return "File harus berformat .ppt atau .pptx.";
  if (file.size === 0) return "File kosong. Pilih file lain.";
  if (file.size > LIMITS.file.maxBytes) return "Ukuran file maksimal 10 MB.";

  return undefined;
}

export function validateSubmission(input: SubmissionInput): FieldErrors {
  const errors: FieldErrors = {};

  const name = input.name.trim();
  const text = input.text.trim();
  const file = input.file;

  if (!name) {
    errors.name = "Nama wajib diisi.";
  } else if (name.length > LIMITS.name.max) {
    errors.name = `Nama maksimal ${LIMITS.name.max} karakter.`;
  }

  const fileError = validateFile(file);
  if (fileError) errors.file = fileError;

  if (text.length > 0) {
    if (text.length < LIMITS.text.min) {
      errors.text = `Teks minimal ${LIMITS.text.min} karakter (sekarang ${text.length}).`;
    } else if (text.length > LIMITS.text.max) {
      errors.text = `Teks maksimal ${LIMITS.text.max} karakter.`;
    }
  }

  const hasValidFile = Boolean(file) && !fileError;
  const hasValidText =
    text.length >= LIMITS.text.min && text.length <= LIMITS.text.max;

  if (!hasValidFile && !hasValidText && !errors.text) {
    errors.form =
      "Isi salah satu: lampirkan file PPT atau tulis teks minimal 50 karakter.";
  }

  return errors;
}
