"use client";

import { useCallback, useEffect, useState } from "react";

import { JournalAdminAPI } from "@/lib/journal/admin-api";
import type { JournalCategory } from "@/lib/journal/types";

function getErrorMessage(error: unknown): string {
  const err = error as {
    response?: {
      data?: {
        message?: string;
      };
    };
  };

  return err.response?.data?.message || "Something went wrong. Please try again.";
}

export default function JournalCategoriesPage() {
  const [categories, setCategories] = useState<JournalCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await JournalAdminAPI.listCategories();

      if (!response.data.success) {
        throw new Error("Unable to load categories.");
      }

      setCategories(response.data.categories || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  function resetForm() {
    setName("");
    setDescription("");
    setEditingId(null);
    setShowForm(false);
    setError("");
  }

  function startCreate() {
    setName("");
    setDescription("");
    setEditingId(null);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function startEdit(category: JournalCategory) {
    setName(category.name);
    setDescription(category.description || "");
    setEditingId(category.id);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName) {
      setError("Category name is required.");
      return;
    }

    if (trimmedName.length > 100) {
      setError("Category name cannot exceed 100 characters.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editingId) {
        const response = await JournalAdminAPI.updateCategory(editingId, {
          name: trimmedName,
          description: trimmedDescription || null,
        });

        setCategories((current) =>
          current.map((category) =>
            category.id === editingId
              ? response.data.category
              : category
          )
        );

        setSuccess("Category updated successfully.");
      } else {
        const response = await JournalAdminAPI.createCategory({
          name: trimmedName,
          description: trimmedDescription || null,
        });

        setCategories((current) =>
          [...current, response.data.category].sort((a, b) =>
            a.name.localeCompare(b.name)
          )
        );

        setSuccess("Category created successfully.");
      }

      resetForm();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(category: JournalCategory) {
    const articleCount = category._count?.journals ?? 0;

    const warning =
      articleCount > 0
        ? `This category currently contains ${articleCount} article(s).\n\nDeleting it will NOT delete those articles. They will remain published or saved in the CMS, but will become uncategorised.\n\nDo you want to continue?`
        : `Delete the category "${category.name}"?\n\nThis action cannot be undone.`;

    if (!window.confirm(warning)) {
      return;
    }

    setDeletingId(category.id);
    setError("");
    setSuccess("");

    try {
      await JournalAdminAPI.deleteCategory(category.id);

      setCategories((current) =>
        current.filter((item) => item.id !== category.id)
      );

      if (editingId === category.id) {
        resetForm();
      }

      setSuccess(`"${category.name}" was deleted successfully.`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#39358c]">
            Editorial organisation
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Journal Categories
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Organise articles into the editorial sections of Nexa Events Journal.
          </p>
        </div>

        <button
          type="button"
          onClick={startCreate}
          className="rounded-lg bg-[#39358c] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2e2a72]"
        >
          + Add Category
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          {success}
        </div>
      )}

      {showForm && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-slate-900">
              {editingId ? "Edit Category" : "Create Category"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Category slugs are generated automatically from the category name.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="category-name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Category name
              </label>
              <input
                id="category-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={100}
                required
                placeholder="e.g. Culture & Heritage"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#39358c] focus:ring-2 focus:ring-[#39358c]/10"
              />
              <p className="mt-1 text-right text-xs text-slate-400">
                {name.length}/100
              </p>
            </div>

            <div>
              <label
                htmlFor="category-description"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Description
              </label>
              <textarea
                id="category-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={3}
                placeholder="Briefly describe the type of content in this category."
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#39358c] focus:ring-2 focus:ring-[#39358c]/10"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#39358c] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2e2a72] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Create Category"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="font-semibold text-slate-900">
              All Categories
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {categories.length} categor{categories.length === 1 ? "y" : "ies"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadCategories()}
            disabled={loading}
            className="text-sm font-medium text-[#39358c] hover:underline disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="px-5 py-12 text-center text-sm text-slate-500">
            Loading categories...
          </div>
        ) : categories.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <h3 className="font-semibold text-slate-800">
              No categories yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Create your first category to organise Journal articles.
            </p>
            <button
              type="button"
              onClick={startCreate}
              className="mt-4 text-sm font-semibold text-[#39358c] hover:underline"
            >
              Create your first category
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {categories.map((category) => (
              <div
                key={category.id}
                className="flex flex-col justify-between gap-4 px-5 py-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-slate-900">
                    {category.name}
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    /journal/category/{category.slug}
                  </p>

                  {category.description && (
                    <p className="mt-2 text-sm text-slate-600">
                      {category.description}
                    </p>
                  )}

                  <p className="mt-2 text-xs font-medium text-slate-500">
                    {category._count?.journals ?? 0} article(s)
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => startEdit(category)}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDelete(category)}
                    disabled={deletingId === category.id}
                    className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === category.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <p className="text-xs leading-relaxed text-slate-500">
        Note: Deleting a category does not delete its articles. Articles
        assigned to that category will become uncategorised and can be
        reassigned through the article editor.
      </p>
    </div>
  );
}
