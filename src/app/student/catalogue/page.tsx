import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { StudentLayout } from "@/components/StudentLayout";
import { CatalogueView } from "@/components/CatalogueView";

export const dynamic = "force-dynamic";

export default async function StudentCataloguePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "STUDENT") redirect("/librarian");

  return (
    <StudentLayout
      title="Book Catalogue"
      subtitle="Search, filter, and request volumes from the university collection."
      userName={user.studentProfile?.fullName || user.email}
    >
      <CatalogueView basePath="/books" />
    </StudentLayout>
  );
}
