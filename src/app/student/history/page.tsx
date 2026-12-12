import { StudentLayout } from "@/components/StudentLayout";

export default function StudentHistoryPage() {
  return (
    <StudentLayout
      title="Borrowing History"
      subtitle="A complete archive of all volumes you have borrowed from the university library."
      userName="Student"
    >
      <div className="rounded-2xl border border-[#EAE7E1] bg-[#FFFFFF] p-12 text-center text-sm text-[#85817B]">
        No borrowing history recorded yet.
      </div>
    </StudentLayout>
  );
}
