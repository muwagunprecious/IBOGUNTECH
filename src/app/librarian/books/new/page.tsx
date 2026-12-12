"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LibrarianLayout } from "@/components/LibrarianLayout";
import { Upload, BookPlus } from "lucide-react";

interface Category {
  id: string;
  name: string;
}

export default function AddNewBookPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({
    title: "",
    author: "",
    isbn: "",
    publisher: "",
    publicationYear: new Date().getFullYear(),
    edition: "1st Edition",
    language: "English",
    categoryId: "",
    shelfLocation: "",
    numberOfCopies: 3,
    summary: "",
    description: "",
    coverImage: "",
    featured: false,
  });
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        const list = data.categories || [];
        setCategories(list);
        if (list.length > 0) {
          setForm((prev) => ({ ...prev, categoryId: list[0].id }));
        }
      });
  }, []);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to upload cover image.");
      } else {
        setForm((prev) => ({ ...prev, coverImage: data.url }));
      }
    } catch {
      setError("Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add book.");
        setSubmitting(false);
        return;
      }
      router.push("/librarian/books");
      router.refresh();
    } catch {
      setError("Network error.");
      setSubmitting(false);
    }
  }

  return (
    <LibrarianLayout
      title="Add New Book"
      subtitle="Catalogue a new title and generate physical copy accession records."
    >
      <form onSubmit={handleSubmit} className="max-w-4xl border border-[#E2D9C8] bg-[#EFE9DE]/50 p-8 space-y-6">
        {error && (
          <div className="border border-[#A44740]/40 bg-[#A44740]/10 px-4 py-3 text-sm text-[#A44740]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#30221D] mb-2">
              Book Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2.5 text-sm focus:border-[#54212B] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#30221D] mb-2">
              Author(s) *
            </label>
            <input
              type="text"
              required
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
              className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2.5 text-sm focus:border-[#54212B] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#30221D] mb-2">
              ISBN *
            </label>
            <input
              type="text"
              required
              value={form.isbn}
              onChange={(e) => setForm({ ...form, isbn: e.target.value })}
              placeholder="978-0134494166"
              className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2.5 text-sm focus:border-[#54212B] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#30221D] mb-2">
              Publisher *
            </label>
            <input
              type="text"
              required
              value={form.publisher}
              onChange={(e) => setForm({ ...form, publisher: e.target.value })}
              className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2.5 text-sm focus:border-[#54212B] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#30221D] mb-2">
              Publication Year *
            </label>
            <input
              type="number"
              required
              value={form.publicationYear}
              onChange={(e) => setForm({ ...form, publicationYear: Number(e.target.value) })}
              className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2.5 text-sm focus:border-[#54212B] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#30221D] mb-2">
              Category *
            </label>
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2.5 text-sm focus:border-[#54212B] focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#30221D] mb-2">
              Edition
            </label>
            <input
              type="text"
              value={form.edition}
              onChange={(e) => setForm({ ...form, edition: e.target.value })}
              className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2.5 text-sm focus:border-[#54212B] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#30221D] mb-2">
              Shelf Location *
            </label>
            <input
              type="text"
              required
              value={form.shelfLocation}
              onChange={(e) => setForm({ ...form, shelfLocation: e.target.value })}
              placeholder="e.g. T-204"
              className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2.5 text-sm focus:border-[#54212B] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#30221D] mb-2">
              Number of Copies *
            </label>
            <input
              type="number"
              min={1}
              max={100}
              required
              value={form.numberOfCopies}
              onChange={(e) => setForm({ ...form, numberOfCopies: Number(e.target.value) })}
              className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2.5 text-sm focus:border-[#54212B] focus:outline-none"
            />
          </div>
        </div>

        {/* Cover Image Upload */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
          <div className="sm:col-span-8 space-y-3">
            <label className="block text-xs uppercase tracking-[0.14em] text-[#30221D]">
              Book Cover Image (JPG, PNG, WebP)
            </label>
            <label className="flex items-center justify-center gap-2 border border-dashed border-[#B4935A] bg-[#F8F5EF] px-4 py-6 text-xs uppercase tracking-[0.14em] text-[#30221D] cursor-pointer hover:bg-[#EFE9DE]">
              <Upload className="h-4 w-4 text-[#B4935A]" />
              {uploading ? "Uploading..." : "Upload Cover Image from Device"}
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
            <input
              type="url"
              value={form.coverImage}
              onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
              placeholder="Or paste an image URL..."
              className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2 text-xs focus:border-[#54212B] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-4">
            {form.coverImage ? (
              <img
                src={form.coverImage}
                alt="Cover preview"
                className="aspect-[2/3] w-32 object-cover border border-[#E2D9C8]"
              />
            ) : (
              <div className="aspect-[2/3] w-32 border border-[#E2D9C8] bg-[#E6DDD0] flex items-center justify-center text-[11px] text-[#82776B]">
                No Cover
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-[0.14em] text-[#30221D] mb-2">
            Short Summary *
          </label>
          <textarea
            required
            rows={2}
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2.5 text-sm focus:border-[#54212B] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-[0.14em] text-[#30221D] mb-2">
            Full Description
          </label>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2.5 text-sm focus:border-[#54212B] focus:outline-none"
          />
        </div>

        <label className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#30221D]">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            className="h-4 w-4 accent-[#54212B]"
          />
          Feature this volume on the public landing page
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 bg-[#54212B] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#F8F5EF] hover:bg-[#3D161E] disabled:opacity-60"
        >
          <BookPlus className="h-4 w-4 text-[#B4935A]" />
          {submitting ? "Saving Book..." : "Save to Catalogue"}
        </button>
      </form>
    </LibrarianLayout>
  );
}
