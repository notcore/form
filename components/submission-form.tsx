"use client";

import { useRef, useState, useTransition, type FormEvent, type ChangeEvent } from "react";
import { submitForm } from "@/app/actions";
import {
  LIMITS,
  formatBytes,
  validateFile,
  validateSubmission,
  type ActionState,
  type FieldErrors,
  type SubmissionInput,
} from "@/lib/validation";

const fieldBase =
  "form-field w-full rounded-2xl px-4 py-3.5 text-[15px] outline-none";
const fieldBad =
  "border-blue-600";

function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <p
      id={id}
      role="alert"
      className="mt-2 text-xs leading-relaxed text-blue-600"
    >
      {message}
    </p>
  );
}

export default function SubmissionForm() {
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [fileInfo, setFileInfo] = useState<{
    name: string;
    size: number;
  } | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const trimmedLength = text.trim().length;

  const counterTone =
    trimmedLength === 0
      ? "text-black/45"
      : trimmedLength < LIMITS.text.min
        ? "text-blue-400"
        : trimmedLength > LIMITS.text.max
          ? "text-blue-600"
          : "text-blue-600";

  function clearError(...fields: Array<keyof FieldErrors>) {
    setErrors((previous) => {
      const next = { ...previous };
      let changed = false;
      for (const field of fields) {
        if (field in next) {
          delete next[field];
          changed = true;
        }
      }
      if ("form" in next) {
        delete next.form;
        changed = true;
      }
      return changed ? next : previous;
    });
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    clearError("file", "form");
    setSuccessMessage(null);

    const file = event.target.files?.[0] ?? null;
    if (!file || file.size === 0) {
      setFileInfo(null);
      return;
    }

    setFileInfo({ name: file.name, size: file.size });

    const fileError = validateFile(file);
    if (fileError) setErrors((previous) => ({ ...previous, file: fileError }));
  }

  function removeFile() {
    if (fileRef.current) fileRef.current.value = "";
    setFileInfo(null);
    clearError("file", "form");
    setSuccessMessage(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const fileEntry = formData.get("file");
    const file =
      fileEntry instanceof File && fileEntry.size > 0 ? fileEntry : null;

    const values: SubmissionInput = {
      name: String(formData.get("name") ?? ""),
      text: String(formData.get("text") ?? ""),
      file,
    };

    const found = validateSubmission(values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setSuccessMessage(null);
      return;
    }

    setErrors({});
    setSuccessMessage(null);

    startTransition(async () => {
      const result: ActionState = await submitForm(formData);

      if (result.ok) {
        form.reset();
        setName("");
        setText("");
        setFileInfo(null);
        setErrors({});
        setSuccessMessage(result.message ?? "Formulir berhasil dikirim.");
      } else {
        setErrors(result.errors ?? {});
      }
    });
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="form-card space-y-6 rounded-[28px] p-5 sm:p-8"
    >
      <div className="border-b border-black/10 pb-5">
        <h2 className="text-lg font-semibold tracking-[-0.03em] text-black">Detail pengiriman</h2>
        <p className="mt-1 text-sm text-black/50">Tanda * wajib diisi.</p>
      </div>

      <div>
        <label
          htmlFor="name"
          className="mb-2 block text-sm font-semibold text-black"
        >
          Nama <span className="text-blue-600">*</span>
        </label>
        <input
          id="name"
          name="name"
          type="text"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setSuccessMessage(null);
            clearError("name", "form");
          }}
          onBlur={() => {
            if (!name.trim()) {
              setErrors((previous) => ({
                ...previous,
                name: "Nama wajib diisi.",
              }));
            }
          }}
          maxLength={LIMITS.name.max}
          autoComplete="name"
          placeholder="Nama lengkap"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "name-error" : undefined}
          className={cn(fieldBase, errors.name && fieldBad)}
        />
        <FieldError id="name-error" message={errors.name} />
      </div>

      <div>
        <div className="mb-1.5 flex items-baseline justify-between gap-3">
          <label
            htmlFor="file"
            className="text-sm font-semibold text-black"
          >
            File PPT{" "}
            <span className="font-normal text-black/45">
              (opsional)
            </span>
          </label>
          <span className="text-xs text-black/45">
            maks 10 MB
          </span>
        </div>

        <input
          ref={fileRef}
          id="file"
          name="file"
          type="file"
          accept={LIMITS.file.accept}
          onChange={handleFileChange}
          aria-invalid={Boolean(errors.file)}
          aria-describedby={cn("file-hint", errors.file && "file-error")}
          className="peer sr-only"
        />

        <label
          htmlFor="file"
          className={cn(
            "flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-black/20 bg-white px-4 py-4 text-sm text-black transition-colors hover:border-blue-400 hover:bg-blue-400/5 peer-focus-visible:outline peer-focus-visible:outline-4 peer-focus-visible:outline-blue-400/25",
            errors.file
              ? "border-blue-600"
              : "",
          )}
        >
          <span className="font-medium">
            {fileInfo ? "Ganti file" : "Pilih file"}
          </span>
          <span className="text-xs text-black/45">
            .ppt / .pptx · maks 10 MB
          </span>
        </label>

        {fileInfo ? (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-blue-400/10 px-3 py-2 text-xs text-black">
            <span className="truncate" title={fileInfo.name}>
              {fileInfo.name}
            </span>
            <span className="shrink-0 text-black/45">
              {formatBytes(fileInfo.size)}
            </span>
            <button
              type="button"
              onClick={removeFile}
              className="ml-auto shrink-0 rounded-lg px-2 py-1 font-semibold text-blue-600 transition-colors hover:bg-blue-400/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              Hapus
            </button>
          </div>
        ) : null}

        <p
          id="file-hint"
          className="mt-2 text-xs text-black/45"
        >
          Kosongkan jika kamu mengisi teks di bawah.
        </p>
        <FieldError id="file-error" message={errors.file} />
      </div>

      <div>
        <div className="mb-1.5 flex items-baseline justify-between gap-3">
          <label
            htmlFor="text"
            className="text-sm font-semibold text-black"
          >
            Teks{" "}
            <span className="font-normal text-black/45">
              (opsional, min 50)
            </span>
          </label>
          <span className={cn("text-xs tabular-nums", counterTone)}>
            {text.length} / {LIMITS.text.max}
          </span>
        </div>
        <textarea
          id="text"
          name="text"
          rows={5}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setSuccessMessage(null);
            clearError("text", "form");
          }}
          onBlur={() => {
            if (trimmedLength > 0 && trimmedLength < LIMITS.text.min) {
              setErrors((previous) => ({
                ...previous,
                text: `Teks minimal ${LIMITS.text.min} karakter (sekarang ${trimmedLength}).`,
              }));
            }
          }}
          maxLength={LIMITS.text.max}
          placeholder="Tulis keterangan di sini…"
          aria-invalid={Boolean(errors.text)}
          aria-describedby={cn("text-hint", errors.text && "text-error")}
          className={cn(
            fieldBase,
            "min-h-32 resize-y",
            errors.text && fieldBad,
          )}
        />
        <p
          id="text-hint"
          className="mt-2 text-xs text-black/45"
        >
          Wajib salah satu: file PPT, atau teks minimal 50 karakter.
        </p>
        <FieldError id="text-error" message={errors.text} />
      </div>

      {errors.form ? (
        <p
          role="alert"
          className="rounded-2xl border border-blue-400/40 bg-blue-400/10 px-4 py-3.5 text-sm text-black"
        >
          {errors.form}
        </p>
      ) : null}

      {successMessage ? (
        <p
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-blue-400/40 bg-blue-400/10 px-4 py-3.5 text-sm text-black"
        >
          {successMessage}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-5 py-3.5 text-[15px] font-semibold text-white transition-[transform,background-color,opacity] duration-150 ease-out hover:bg-blue-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400/30 disabled:cursor-not-allowed disabled:opacity-60 motion-safe:active:scale-[0.985]"
      >
        {pending ? (
          <>
            <span
              aria-hidden="true"
              className="size-3.5 rounded-full border-2 border-white/40 border-t-white motion-safe:animate-spin"
            />
            Mengirim…
          </>
        ) : (
          "Kirim"
        )}
      </button>
    </form>
  );
}
