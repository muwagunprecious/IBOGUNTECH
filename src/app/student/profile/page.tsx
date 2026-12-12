"use client";

import { useEffect, useState } from "react";
import { StudentLayout } from "@/components/StudentLayout";
import { User, Save } from "lucide-react";

export default function StudentProfilePage() {
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState({
    fullName: "",
    matricNumber: "",
    department: "",
    faculty: "",
    level: "",
    phone: "",
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setUserId(data.user.id);
          setEmail(data.user.email);
          if (data.user.studentProfile) {
            setProfile({
              fullName: data.user.studentProfile.fullName || "",
              matricNumber: data.user.studentProfile.matricNumber || "",
              department: data.user.studentProfile.department || "",
              faculty: data.user.studentProfile.faculty || "",
              level: data.user.studentProfile.level || "",
              phone: data.user.studentProfile.phone || "",
            });
          }
        }
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);
    const res = await fetch(`/api/students/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: profile.phone, level: profile.level }),
    });
    if (res.ok) setSaved(true);
  }

  return (
    <StudentLayout
      title="Student Profile"
      subtitle="Your university library membership record."
      userName={profile.fullName || email}
    >
      <div className="max-w-2xl border border-[#E2D9C8] bg-[#EFE9DE]/50 p-8">
        <div className="flex items-center gap-4 pb-6 border-b border-[#E2D9C8] mb-6">
          <div className="flex h-14 w-14 items-center justify-center bg-[#54212B] text-[#B4935A] border border-[#B4935A]/40">
            <User className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#292522]">{profile.fullName}</h2>
            <p className="text-xs uppercase tracking-[0.14em] text-[#82776B]">
              {profile.matricNumber} • {email}
            </p>
          </div>
        </div>

        {saved && (
          <div className="mb-6 border border-[#526C55]/40 bg-[#526C55]/10 px-4 py-3 text-sm text-[#526C55]">
            Profile updated successfully.
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#82776B] mb-1.5">
                Faculty
              </label>
              <input
                type="text"
                disabled
                value={profile.faculty}
                className="w-full border border-[#D6CEC2] bg-[#E6DDD0]/60 px-4 py-2.5 text-sm text-[#82776B]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#82776B] mb-1.5">
                Department
              </label>
              <input
                type="text"
                disabled
                value={profile.department}
                className="w-full border border-[#D6CEC2] bg-[#E6DDD0]/60 px-4 py-2.5 text-sm text-[#82776B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#30221D] mb-1.5">
                Academic Level
              </label>
              <select
                value={profile.level}
                onChange={(e) => setProfile({ ...profile, level: e.target.value })}
                className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2.5 text-sm focus:border-[#54212B] focus:outline-none"
              >
                <option>100 Level</option>
                <option>200 Level</option>
                <option>300 Level</option>
                <option>400 Level</option>
                <option>500 Level</option>
                <option>Postgraduate</option>
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-[#30221D] mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full border border-[#D6CEC2] bg-[#F8F5EF] px-4 py-2.5 text-sm focus:border-[#54212B] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-[#54212B] px-6 py-3 text-xs font-medium uppercase tracking-[0.15em] text-[#F8F5EF] hover:bg-[#3D161E] transition-colors"
          >
            <Save className="h-3.5 w-3.5 text-[#B4935A]" />
            Save Changes
          </button>
        </form>
      </div>
    </StudentLayout>
  );
}
