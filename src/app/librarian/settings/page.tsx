"use client";

import { useEffect, useState } from "react";
import { LibrarianLayout } from "@/components/LibrarianLayout";
import { Save } from "lucide-react";

export default function LibrarianSettingsPage() {
  const [role, setRole] = useState("LIBRARIAN");
  const [settings, setSettings] = useState({
    libraryName: "",
    libraryEmail: "",
    libraryPhone: "",
    maxBooksPerStudent: 4,
    borrowDurationDays: 14,
    maxRenewals: 2,
    allowRenewals: true,
    allowRequestsWithOverdue: false,
  });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((d) => {
        if (d.user) setRole(d.user.role);
      });

    fetch("/api/settings")
      .then((res) => res.json())
      .then((d) => {
        if (d.settings) setSettings(d.settings);
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);
    setError("");
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Only Administrators can update library settings.");
    } else {
      setSaved(true);
    }
  }

  return (
    <LibrarianLayout
      title="Library Settings"
      subtitle="Configure circulation rules, borrowing limits, and institutional details."
      userRole={role}
    >
      <div className="max-w-2xl border border-[#E2D9C8] bg-[#EFE9DE]/50 p-8">
        {saved && (
          <div className="mb-6 border border-[#526C55]/40 bg-[#526C55]/10 px-4 py-3 text-sm text-[#526C55]">
            Library settings updated successfully.
          </div>
        )}
        {error && (
          <div className="mb-6 border border-[#A44740]/40 bg-[#A44740]/10 px-4 py-3 text-sm text-[#A44740]">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#30221D] mb-2">
              Institution / Library Name
            </label>
            <input
              type="text"
              value={settings.libraryName}
              onChange={(e) => setSettings({ ...settings, libraryName: e.target.value })}
              className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#30221D] mb-2">
                Max Books / Student
              </label>
              <input
                type="number"
                value={settings.maxBooksPerStudent}
                onChange={(e) =>
                  setSettings({ ...settings, maxBooksPerStudent: Number(e.target.value) })
                }
                className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#30221D] mb-2">
                Borrow Duration (Days)
              </label>
              <input
                type="number"
                value={settings.borrowDurationDays}
                onChange={(e) =>
                  setSettings({ ...settings, borrowDurationDays: Number(e.target.value) })
                }
                className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#30221D] mb-2">
                Max Renewals
              </label>
              <input
                type="number"
                value={settings.maxRenewals}
                onChange={(e) =>
                  setSettings({ ...settings, maxRenewals: Number(e.target.value) })
                }
                className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-2.5 text-sm text-[#292522]">
              <input
                type="checkbox"
                checked={settings.allowRenewals}
                onChange={(e) => setSettings({ ...settings, allowRenewals: e.target.checked })}
                className="h-4 w-4 accent-[#54212B]"
              />
              Allow students to request book renewals
            </label>
            <label className="flex items-center gap-2.5 text-sm text-[#292522]">
              <input
                type="checkbox"
                checked={settings.allowRequestsWithOverdue}
                onChange={(e) =>
                  setSettings({ ...settings, allowRequestsWithOverdue: e.target.checked })
                }
                className="h-4 w-4 accent-[#54212B]"
              />
              Allow students with overdue books to submit new requests
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-[#54212B] px-6 py-3 text-xs font-medium uppercase tracking-[0.15em] text-[#F8F5EF] hover:bg-[#3D161E]"
          >
            <Save className="h-3.5 w-3.5 text-[#B4935A]" />
            Save Settings
          </button>
        </form>
      </div>
    </LibrarianLayout>
  );
}
