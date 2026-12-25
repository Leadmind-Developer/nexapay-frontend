
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ChangeEvent } from "react";

import JournalRichTextEditor from "@/components/journal/admin/JournalRichTextEditor";
import { JournalAdminAPI } from "@/lib/journal/admin-api";

import type {
  JournalArticle,
  JournalCategory,
  JournalContentType,
} from "@/lib/journal/types";

interface JournalArticleEditorProps {
  articleId?: string;
}

interface ArticleForm {
  title: string;
  slug: string;
  focusKeyword: string;
  secondaryKeywords: string;
  edition: string;
  country: string;
  researchDate: string;
  content: string;
  contentType: JournalContentType;
  categoryId: string;
  excerpt: string;
  tags: string;
  featuredImage: string;
  authorName: string;
  seoTitle: string;
  seoDescription: string;
  isFeatured: boolean;
}

const initialForm: ArticleForm = {
  title: "",
  slug: "",
  focusKeyword: "",
  secondaryKeywords: "",
  edition: "",
  country: "",
  researchDate: "",
  content: "",
  contentType: "ARTICLE",
  categoryId: "",
  excerpt: "",
  tags: "",
  featuredImage: "",
  authorName: "",
  seoTitle: "",
  seoDescription: "",
  isFeatured: false,
};

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#39358c] dark:border-gray-700 dark:bg-gray-900 dark:text-white";

const labelClass =
  "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300";

function suggestArticleSlug(value: string): string {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 180);
}

export default function JournalArticleEditor({
  articleId,
}: JournalArticleEditorProps) {
  const router = useRouter();

  const [form, setForm] = useState<ArticleForm>(initialForm);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [categories, setCategories] = useState<JournalCategory[]>([]);
  const [articleStatus, setArticleStatus] = useState<
    "DRAFT" | "PUBLISHED" | "ARCHIVED" | null
  >(null);

  const [loading, setLoading] = useState(Boolean(articleId));
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function loadEditorData() {
      setLoading(true);
      setError("");

      try {
        const categoryResponse = await JournalAdminAPI.listCategories();

        if (!active) return;

        setCategories(categoryResponse.data.categories ?? []);

        if (articleId) {
          const articleResponse =
            await JournalAdminAPI.getArticle(articleId);

          if (!active) return;

          const article: JournalArticle = articleResponse.data.article;

          setForm({
            title: article.title ?? "",
            slug: article.slug ?? "",
            focusKeyword: article.focusKeyword ?? "",
            secondaryKeywords: (article.secondaryKeywords ?? []).join(", "),
            edition: article.edition ?? "",
            country: article.country ?? "",
            researchDate: article.researchDate?.slice(0, 10) ?? "",
            content: article.content ?? "",
            contentType: article.contentType ?? "ARTICLE",
            categoryId: article.categoryId ?? "",
            excerpt: article.excerpt ?? "",
            tags: (article.tags ?? []).join(", "),
            featuredImage: article.featuredImage ?? "",
            authorName: article.authorName ?? "",
            seoTitle: article.seoTitle ?? "",
            seoDescription: article.seoDescription ?? "",
            isFeatured: article.isFeatured ?? false,
          });

          setSlugManuallyEdited(true);

          setArticleStatus(article.status ?? null);
        }
      } catch (err) {
        console.error("Failed to load Journal editor data:", err);

        if (active) {
          setError(
            articleId
              ? "Unable to load this article. Please check your access and try again."
              : "Unable to load Journal categories. Please try again."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEditorData();

    return () => {
      active = false;
    };
  }, [articleId]);

  function updateField<K extends keyof ArticleForm>(
    field: K,
    value: ArticleForm[K]
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleImageUpload(
  event: ChangeEvent<HTMLInputElement>
) {
  const input = event.currentTarget;
  const file = input.files?.[0];

  if (!file) return;

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    setError("Please select a JPEG, PNG or WebP image.");
    input.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    setError("Image must not exceed 5 MB.");
    input.value = "";
    return;
  }

  setError("");
  setSuccess("");
  setUploadingImage(true);

  try {
    const response = await JournalAdminAPI.uploadImage(file);
    const imageUrl = response.data.image.url;

    updateField("featuredImage", imageUrl);
    setSuccess("Featured image uploaded successfully.");
  } catch (err) {
    console.error("Failed to upload Journal image:", err);
    setError("Image upload failed. Please try again.");
  } finally {
    setUploadingImage(false);
    input.value = "";
  }
}

  async function saveArticle(publishAfterSave: boolean) {
    setError("");
    setSuccess("");

    if (uploadingImage) {
        setError("Please wait for the image upload to finish.");
        return;
    }

    if (!form.title.trim()) {
      setError("Please enter an article title.");
      return;
    }

    if (!form.content.replace(/<[^>]*>/g, "").trim()) {
      setError("Please enter the article content.");
      return;
    }

    if (form.featuredImage.trim()) {
      try {
        const imageUrl = new URL(form.featuredImage.trim());

        if (!["http:", "https:"].includes(imageUrl.protocol)) {
          throw new Error("Invalid image URL protocol");
        }
      } catch {
        setError("Please enter a valid HTTP or HTTPS featured image URL.");
        return;
      }
    }

    setSaving(true);

    try {
      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim(),
        content: form.content,
        contentType: form.contentType,
        categoryId: form.categoryId || null,
        excerpt: form.excerpt.trim() || null,
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        featuredImage: form.featuredImage.trim() || null,
        authorName: form.authorName.trim() || null,
        seoTitle: form.seoTitle.trim() || null,
        seoDescription: form.seoDescription.trim() || null,
        focusKeyword: form.focusKeyword.trim() || null,
        secondaryKeywords: form.secondaryKeywords
          .split(",")
          .map((keyword) => keyword.trim())
          .filter(Boolean),
        edition: form.edition.trim() || null,
        country: form.country.trim() || null,
        researchDate: form.researchDate || null,
        isFeatured: form.isFeatured,
      };

      let savedArticleId = articleId;

      if (articleId) {
        await JournalAdminAPI.updateArticle(articleId, payload);
      } else {
        const response = await JournalAdminAPI.createArticle(payload);
        savedArticleId = response.data.article.id;
      }

      if (!savedArticleId) {
        throw new Error("The article could not be saved.");
      }

      if (publishAfterSave) {
        await JournalAdminAPI.publishArticle(savedArticleId);
        setSuccess("Article published successfully.");
      } else {
        setSuccess(
          articleId
            ? "Article changes saved successfully."
            : "Article saved as a draft."
        );
      }

      router.push("/admin/journal");
      router.refresh();
    } catch (err) {
      console.error("Failed to save Journal article:", err);

      setError(
        publishAfterSave
          ? "Unable to save and publish the article. Please check the article and try again."
          : "Unable to save the article. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-12 text-center text-sm text-gray-500 dark:border-gray-800 dark:bg-gray-900">
        Loading article editor...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {articleId ? "Edit Article" : "Create Article"}
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Write, format and optimise your Journal content.
          </p>
        </div>

        <Link
          href="/admin/journal"
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          Back to articles
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300">
          {success}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-6">
          <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <div>
              <label className={labelClass} htmlFor="journal-title">
                Article title *
              </label>
              <input
                id="journal-title"
                className={inputClass}
                value={form.title}
                onChange={(event) => {
                  const title = event.target.value;
                  updateField("title", title);

                  if (!articleId && !slugManuallyEdited) {
                    updateField("slug", suggestArticleSlug(title));
                }
              }}
                placeholder="Enter an engaging article title"
                maxLength={200}
                required
              />
            </div>

                        <div>
              <label className={labelClass} htmlFor="journal-slug">
                Article URL slug
              </label>
              <input
                id="journal-slug"
                className={inputClass}
                value={form.slug}
                maxLength={180}
                onChange={(event) => {
                  setSlugManuallyEdited(true);
                  updateField("slug", suggestArticleSlug(event.target.value));
                }}
                placeholder="article-url-slug"
              />
              <p className="mt-1 text-xs text-gray-500">
                URL: /journal/{form.slug || "article-slug"}. Changing a
                published article's slug will preserve its previous URL
                through a redirect.
              </p>
            </div>

            <div>
              <label className={labelClass}>Article content *</label>
              <JournalRichTextEditor
                content={form.content}
                onChange={(content) => updateField("content", content)}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="journal-excerpt">
                Excerpt
              </label>
              <textarea
                id="journal-excerpt"
                className={inputClass}
                rows={4}
                value={form.excerpt}
                onChange={(event) =>
                  updateField("excerpt", event.target.value)
                }
                placeholder="A short summary for article cards and search previews..."
              />
            </div>
          </section>

          <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Search engine optimisation
            </h3>

            <div>
              <label className={labelClass} htmlFor="journal-seo-title">
                SEO title
              </label>
              <input
                id="journal-seo-title"
                className={inputClass}
                maxLength={70}
                value={form.seoTitle}
                onChange={(event) =>
                  updateField("seoTitle", event.target.value)
                }
                placeholder="SEO title (maximum 70 characters)"
              />
              <p className="mt-1 text-xs text-gray-500">
                {form.seoTitle.length}/70 characters
              </p>
            </div>

            <div>
              <label
                className={labelClass}
                htmlFor="journal-seo-description"
              >
                SEO description
              </label>
              <textarea
                id="journal-seo-description"
                className={inputClass}
                rows={3}
                maxLength={160}
                value={form.seoDescription}
                onChange={(event) =>
                  updateField("seoDescription", event.target.value)
                }
                placeholder="Describe this article for search engine results..."
              />
              <p className="mt-1 text-xs text-gray-500">
                {form.seoDescription.length}/160 characters
              </p>
            </div>

                        <div>
              <label className={labelClass} htmlFor="journal-focus-keyword">
                Focus keyword
              </label>
              <input
                id="journal-focus-keyword"
                className={inputClass}
                maxLength={120}
                value={form.focusKeyword}
                onChange={(event) =>
                  updateField("focusKeyword", event.target.value)
                }
                placeholder="Primary search keyword"
              />
            </div>

            <div>
              <label
                className={labelClass}
                htmlFor="journal-secondary-keywords"
              >
                Secondary keywords
              </label>
              <input
                id="journal-secondary-keywords"
                className={inputClass}
                value={form.secondaryKeywords}
                onChange={(event) =>
                  updateField("secondaryKeywords", event.target.value)
                }
                placeholder="Keyword one, keyword two, keyword three"
              />
              <p className="mt-1 text-xs text-gray-500">
                Separate keywords with commas.
              </p>
            </div>

            <div>
              <label className={labelClass} htmlFor="journal-edition">
                Edition
              </label>
              <input
                id="journal-edition"
                className={inputClass}
                maxLength={80}
                value={form.edition}
                onChange={(event) =>
                  updateField("edition", event.target.value)
                }
                placeholder="e.g. December 2026"
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="journal-country">
                Country
              </label>
              <input
                id="journal-country"
                className={inputClass}
                maxLength={80}
                value={form.country}
                onChange={(event) =>
                  updateField("country", event.target.value)
                }
                placeholder="e.g. Nigeria"
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="journal-research-date">
                Research date
              </label>
              <input
                id="journal-research-date"
                type="date"
                className={inputClass}
                value={form.researchDate}
                onChange={(event) =>
                  updateField("researchDate", event.target.value)
                }
              />
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Article settings
            </h3>

            <div>
              <label className={labelClass} htmlFor="journal-type">
                Content type
              </label>
              <select
                id="journal-type"
                className={inputClass}
                value={form.contentType}
                onChange={(event) =>
                  updateField(
                    "contentType",
                    event.target.value as JournalContentType
                  )
                }
              >
                <option value="ARTICLE">Article</option>
                <option value="GUIDE">Guide</option>
                <option value="UPDATE">Update</option>
                <option value="ANNOUNCEMENT">Announcement</option>
              </select>
            </div>

            <div>
              <label className={labelClass} htmlFor="journal-category">
                Category
              </label>
              <select
                id="journal-category"
                className={inputClass}
                value={form.categoryId}
                onChange={(event) =>
                  updateField("categoryId", event.target.value)
                }
              >
                <option value="">Uncategorised</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass} htmlFor="journal-author">
                Author name
              </label>
              <input
                id="journal-author"
                className={inputClass}
                value={form.authorName}
                onChange={(event) =>
                  updateField("authorName", event.target.value)
                }
                placeholder="Author name"
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="journal-tags">
                Tags
              </label>
              <input
                id="journal-tags"
                className={inputClass}
                value={form.tags}
                onChange={(event) =>
                  updateField("tags", event.target.value)
                }
                placeholder="Events, Lagos, Culture"
              />
              <p className="mt-1 text-xs text-gray-500">
                Separate tags with commas.
              </p>
            </div>

            <div className="space-y-3">
  <label className={labelClass} htmlFor="journal-image-upload">
    Featured image
  </label>

  {form.featuredImage && (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
        <img
          src={form.featuredImage}
          alt="Featured image preview"
          className="h-40 w-full object-cover"
        />
      </div>

      <button
        type="button"
        onClick={() => updateField("featuredImage", "")}
        className="text-xs font-medium text-red-600 hover:underline dark:text-red-400"
      >
        Remove featured image
      </button>
    </div>
  )}

  <input
    type="file"
    id="journal-image-upload"
    accept="image/jpeg,image/png,image/webp"
    onChange={handleImageUpload}
    disabled={uploadingImage}
    className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#39358c] file:px-3 file:py-2 file:text-sm file:font-medium file:text-white hover:file:opacity-90 disabled:opacity-50 dark:text-gray-300"
  />

  <p className="text-xs text-gray-500">
    JPEG, PNG or WebP. Maximum file size: 5 MB.
  </p>

  {uploadingImage && (
    <p className="text-sm font-medium text-[#39358c]">
      Uploading image to Cloudinary...
    </p>
  )}

  <div>
    <label
      className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400"
      htmlFor="journal-image"
    >
      Or enter an image URL
    </label>

    <input
      id="journal-image"
      type="url"
      className={inputClass}
      value={form.featuredImage}
      onChange={(event) =>
        updateField("featuredImage", event.target.value)
      }
      placeholder="https://..."
    />
  </div>
</div>

            <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(event) =>
                  updateField("isFeatured", event.target.checked)
                }
                className="h-4 w-4 accent-[#39358c]"
              />
              Feature this article
            </label>

            {articleStatus && (
              <p className="text-xs text-gray-500">
                Current status: <strong>{articleStatus}</strong>
              </p>
            )}
          </section>

          <section className="space-y-3 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Publishing
            </h3>

            <button
              type="button"
              disabled={saving}
              onClick={() => saveArticle(false)}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              {saving ? "Saving..." : articleId ? "Save changes" : "Save draft"}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => saveArticle(true)}
              className="w-full rounded-lg bg-[#39358c] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              {saving
                ? "Processing..."
                : articleStatus === "PUBLISHED"
                  ? "Save and republish"
                  : "Save and publish"}
            </button>

            <p className="text-xs leading-5 text-gray-500">
              Saving changes does not change an existing article's publication
              status. Publishing makes the article publicly visible.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
