"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LayoutDashboard, Calendar, FileQuestion, Users, ShieldAlert, Award, LogOut } from "lucide-react";

interface Props {
  profile: { full_name: string; email: string; role: string };
  children: React.ReactNode;
}

export default function DashboardShell({ profile, children }: Props) {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const role = profile.role;

  const navItems = [
    { label: "Ringkasan", href: "/dashboard", icon: LayoutDashboard, roles: ["all"] },
    { label: "Periode & Sesi EPT", href: "/dashboard/periods", icon: Calendar, roles: ["super_admin", "admin_pusat_bahasa", "test_manager"] },
    { label: "Verifikasi Peserta", href: "/dashboard/verifications", icon: Users, roles: ["super_admin", "admin_pusat_bahasa"] },
    { label: "Bank Soal & Review", href: "/dashboard/questions", icon: FileQuestion, roles: ["super_admin", "test_manager", "item_writer", "reviewer"] },
    { label: "Proctoring Sesi", href: "/dashboard/proctoring", icon: ShieldAlert, roles: ["super_admin", "test_manager", "proctor"] },
    { label: "Daftar Periode EPT", href: "/dashboard/register-period", icon: Calendar, roles: ["participant"] },
    { label: "Hasil & Sertifikat", href: "/dashboard/results", icon: Award, roles: ["participant", "super_admin", "admin_pusat_bahasa"] },
  ].filter((item) => item.roles.includes("all") || item.roles.includes(role));

  return (
    <div className="min-h-screen flex bg-slate-50">
      <aside className="w-64 bg-navy-900 text-white hidden md:flex flex-col">
        <div className="p-5 border-b border-white/10">
          <div className="font-bold text-lg text-gold-400">EPT UPY</div>
          <div className="text-xs text-slate-300 mt-0.5 capitalize">{role.replace(/_/g, " ")}</div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-200 hover:bg-white/10 transition"
              >
                <Icon className="w-4 h-4 text-gold-400" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-white/10">
          <div className="text-xs font-semibold truncate">{profile.full_name}</div>
          <div className="text-[11px] text-slate-400 truncate mb-3">{profile.email}</div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-white/10 hover:bg-red-600/80 text-xs font-semibold transition"
          >
            <LogOut className="w-3.5 h-3.5" /> Keluar
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-8 overflow-y-auto">{children}</main>
    </div>
  );
}
