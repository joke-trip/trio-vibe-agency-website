import { useCallback, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Copy, FileUp, ImageUp, Search } from "lucide-react";
import { getMediaLibrary, replaceDocument, uploadMedia } from "./admin.functions";

type MediaRow = {
  id: string;
  storage_path: string;
  alt_en: string | null;
  alt_ar: string | null;
  section: string | null;
  width: number | null;
  height: number | null;
  signedUrl?: string;
};
type DocumentRow = {
  id: string;
  language: string;
  title_en: string | null;
  title_ar: string | null;
  storage_path: string;
  file_size?: string | null;
  signedUrl?: string;
};

function publicUrl(bucket: "media" | "documents", path: string) {
  const base = String(import.meta.env["VITE_SUPABASE_URL"] ?? "").replace(/\/$/, "");
  return base ? `${base}/storage/v1/object/public/${bucket}/${path}` : "";
}
function missingAlt(row: MediaRow) {
  return (
    !row.alt_en?.trim() ||
    row.alt_en.trim().length < 2 ||
    !row.alt_ar?.trim() ||
    row.alt_ar.trim().length < 2
  );
}
async function imageSize(file: File): Promise<{ width: number; height: number }> {
  const url = URL.createObjectURL(file);
  try {
    return await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = () => reject(new Error("Could not read this image."));
      img.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function MediaLibrary() {
  const load = useServerFn(getMediaLibrary);
  const upload = useServerFn(uploadMedia);
  const replace = useServerFn(replaceDocument);
  const [media, setMedia] = useState<MediaRow[]>([]);
  const [documents, setDocuments] = useState<DocumentRow[]>([]);
  const [query, setQuery] = useState("");
  const [onlyMissingAlt, setOnlyMissingAlt] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [altEn, setAltEn] = useState("");
  const [altAr, setAltAr] = useState("");
  const [section, setSection] = useState("library");

  const refresh = useCallback(async () => {
    try {
      const result = (await load()) as unknown as {
        media: MediaRow[];
        documents: DocumentRow[];
        truncated?: boolean;
        limit?: number;
      };
      setMedia(result.media ?? []);
      setDocuments(result.documents ?? []);
      if (result.truncated)
        setNotice(
          `Showing the newest ${result.limit ?? result.media.length} media rows only — older media exists beyond the limit and is not loaded here.`,
        );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load the media library.");
    }
  }, [load]);
  useEffect(() => {
    void refresh();
  }, [refresh]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return media.filter(
      (row) =>
        (!onlyMissingAlt || missingAlt(row)) &&
        (!q ||
          [row.alt_en, row.alt_ar, row.storage_path, row.section].some((v) =>
            String(v ?? "")
              .toLowerCase()
              .includes(q),
          )),
    );
  }, [media, query, onlyMissingAlt]);
  const missingCount = media.filter(missingAlt).length;

  const copy = async (url: string) => {
    if (!url) {
      setError("Public URL unavailable: VITE_SUPABASE_URL is not set.");
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Public URL copied.");
    } catch {
      setError("Copy failed — select the URL manually.");
    }
  };

  const onUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    const formEl = event.currentTarget;
    const file = new FormData(formEl).get("original");
    try {
      if (!(file instanceof File) || !file.size) throw new Error("Choose an image first.");
      if (altEn.trim().length < 2 || altAr.trim().length < 2)
        throw new Error("Alt text is required in English and Arabic (at least 2 characters each).");
      const { width, height } = await imageSize(file);
      const data = new FormData();
      data.set("original", file);
      data.set(
        "metadata",
        JSON.stringify({
          alt_en: altEn.trim(),
          alt_ar: altAr.trim(),
          width,
          height,
          section: section.trim() || "library",
          sector_id: null,
          focal_x: 50,
          focal_y: 50,
          sort_order: 0,
        }),
      );
      await upload({ data });
      formEl.reset();
      setAltEn("");
      setAltAr("");
      setNotice("Image uploaded.");
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  const onReplace = async (id: string, file: File | null) => {
    if (!file) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const data = new FormData();
      data.set("id", id);
      data.set("file", file);
      await replace({ data });
      setNotice("PDF replaced — the public URL stays the same.");
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "PDF replacement failed.");
    } finally {
      setBusy(false);
    }
  };

  const input =
    "mt-2 min-h-12 w-full rounded-xl border border-border bg-background px-4 py-3 text-base outline-none transition-colors duration-200 focus:border-primary";
  return (
    <div>
      {error ? (
        <p role="alert" className="mb-4 text-sm text-primary">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p role="status" className="mb-4 text-sm text-muted-foreground">
          {notice}
        </p>
      ) : null}

      <form onSubmit={onUpload} className="rounded-xl border border-border bg-card p-6">
        <h2 className="flex items-center gap-2 font-display text-2xl">
          <ImageUp className="size-5" /> Upload image
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          PNG, JPEG, WebP or AVIF up to 20 MB. Alt text in both languages is required.
        </p>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <label className="text-sm font-medium">
            Image file
            <input
              required
              type="file"
              name="original"
              accept="image/png,image/jpeg,image/webp,image/avif"
              className={input}
            />
          </label>
          <label className="text-sm font-medium">
            Section
            <input value={section} onChange={(e) => setSection(e.target.value)} className={input} />
          </label>
          <label className="text-sm font-medium">
            Alt text (English) *
            <input
              required
              minLength={2}
              value={altEn}
              onChange={(e) => setAltEn(e.target.value)}
              className={input}
            />
          </label>
          <label className="text-sm font-medium">
            Alt text (Arabic) *
            <input
              required
              minLength={2}
              dir="rtl"
              value={altAr}
              onChange={(e) => setAltAr(e.target.value)}
              className={input}
            />
          </label>
        </div>
        <button
          disabled={busy}
          className="mt-6 inline-flex min-h-12 items-center rounded-full px-6 text-sm font-semibold btn-primary"
        >
          {busy ? "Working…" : "Upload"}
        </button>
      </form>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <label className="relative min-w-64 flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search alt text, path or section…"
            aria-label="Search media"
            className="min-h-12 w-full rounded-xl border border-border bg-background py-3 pe-4 ps-11 text-base outline-none transition-colors duration-200 focus:border-primary"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={onlyMissingAlt}
            onChange={(e) => setOnlyMissingAlt(e.target.checked)}
            className="accent-primary"
          />
          Missing alt only
        </label>
        <p className="text-sm text-muted-foreground">
          {visible.length} of {media.length} images
        </p>
      </div>
      {missingCount ? (
        <p
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-card p-4 text-sm text-primary"
        >
          <AlertTriangle className="size-4 shrink-0" /> {missingCount} image
          {missingCount === 1 ? "" : "s"} missing alt text (English or Arabic). Fix them in the
          Media collection rows.
        </p>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((row) => {
          const url = publicUrl("media", row.storage_path);
          return (
            <figure
              key={row.id}
              className="overflow-hidden rounded-xl border border-border bg-card"
            >
              {row.signedUrl || url ? (
                <img
                  src={row.signedUrl || url}
                  alt={row.alt_en ?? ""}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              ) : (
                <div className="grid aspect-[4/3] place-items-center text-sm text-muted-foreground">
                  No preview
                </div>
              )}
              <figcaption className="p-4">
                <p className="truncate text-sm font-medium">{row.alt_en || "(no English alt)"}</p>
                <p className="mt-1 truncate text-sm text-muted-foreground" dir="rtl">
                  {row.alt_ar || "(بدون نص بديل)"}
                </p>
                <p className="mt-2 truncate text-xs text-muted-foreground">
                  {row.storage_path}
                  {row.width && row.height ? ` · ${row.width}×${row.height}` : ""}
                  {row.section ? ` · ${row.section}` : ""}
                </p>
                {missingAlt(row) ? (
                  <p className="mt-2 flex items-center gap-1 text-xs text-primary">
                    <AlertTriangle className="size-3" /> Missing alt text
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={() => void copy(row.signedUrl || url || "")}
                  className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-sm btn-secondary"
                >
                  <Copy className="size-3" /> Copy public URL
                </button>
              </figcaption>
            </figure>
          );
        })}
      </div>
      {!visible.length ? (
        <p className="mt-6 rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">
          No images match.
        </p>
      ) : null}

      <h2 className="mt-10 flex items-center gap-2 font-display text-2xl">
        <FileUp className="size-5" /> Content-plan PDFs
      </h2>
      <div className="mt-4 overflow-hidden rounded-xl border border-border">
        {documents.map((doc) => (
          <div
            key={doc.id}
            className="flex flex-wrap items-center gap-4 border-b border-border bg-card p-4 last:border-0"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {doc.title_en ?? doc.storage_path}{" "}
                <span className="text-xs uppercase text-muted-foreground">({doc.language})</span>
              </p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {doc.storage_path}
                {doc.file_size ? ` · ${doc.file_size}` : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void copy(doc.signedUrl || publicUrl("documents", doc.storage_path))}
              className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-sm btn-secondary"
            >
              <Copy className="size-3" /> Copy public URL
            </button>
            <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 py-2 text-sm font-semibold btn-primary">
              Replace PDF
              <input
                type="file"
                accept="application/pdf"
                className="sr-only"
                disabled={busy}
                onChange={(e) => {
                  void onReplace(doc.id, e.target.files?.[0] ?? null);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
        ))}
        {!documents.length ? (
          <p className="bg-card p-8 text-center text-sm text-muted-foreground">No documents yet.</p>
        ) : null}
      </div>
    </div>
  );
}
