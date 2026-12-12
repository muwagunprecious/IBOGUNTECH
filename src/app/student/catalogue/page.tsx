import { StudentLayout } from "@/components/StudentLayout";
import { CatalogueView } from "@/components/CatalogueView";

export default function StudentCataloguePage() {
  return (
    <StudentLayout
      title="Book Catalogue"
      subtitle="Search, filter, and explore volumes from the university collection."
      userName="Student"
    >
      <CatalogueView basePath="/books" />
    </StudentLayout>
  );
}
