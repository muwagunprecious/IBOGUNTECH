import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { CatalogueView } from "@/components/CatalogueView";

export const dynamic = "force-dynamic";

export default async function PublicCataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sort?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;

  const navUser = user
    ? {
        role: user.role,
        name: user.studentProfile?.fullName || user.librarianProfile?.fullName || user.email,
      }
    : null;

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#292522]">
      <Navbar user={navUser} />
      <main className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-10 border-b border-[#E2D9C8] pb-8">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#B4935A] mb-2">
            University Holdings
          </p>
          <h1 className="font-serif text-4xl font-medium text-[#292522]">
            Library Collection
          </h1>
          <p className="mt-2 text-sm text-[#82776B] max-w-2xl">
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
