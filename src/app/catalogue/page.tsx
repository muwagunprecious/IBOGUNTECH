import { Navbar } from "@/components/Navbar";
import { CatalogueView } from "@/components/CatalogueView";

export default async function PublicCataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sort?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#242323]">
      <Navbar user={null} />
      <main className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-10 border-b border-[#EAE7E1] pb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B4935A] mb-2">
            University Holdings
          </p>
          <h1 className="font-display text-4xl font-bold text-[#242323]">
            Library Collection
          </h1>
          <p className="mt-2 text-sm text-[#85817B] max-w-2xl">
            Browse our curated archive of academic textbooks, monographs, and literary classics.
          </p>
        </div>

        <CatalogueView
          initialCategory={params.category || "all"}
          initialSort={params.sort || "recent"}
          basePath="/books"
        />
      </main>
    </div>
  );
}
