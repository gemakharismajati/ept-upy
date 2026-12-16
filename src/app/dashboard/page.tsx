import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [{ count: totalPeriods }, { count: totalRegistrations }, { count: totalQuestions }] = await Promise.all([
    supabase.from("ept_periods").select("*", { count: "exact", head: true }),
    supabase.from("registrations").select("*", { count: "exact", head: true }),
    supabase.from("question_items").select("*", { count: "exact", head: true }),
  ]);

  const { data: myRegs } = await supabase
    .from("registrations")
    .select("*, ept_periods(name, code), test_sessions(name, session_date, start_time)")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Dashboard EPT UPY</h1>
        <p className="text-sm text-slate-500">Ringkasan operasional dan status layanan Pusat Bahasa UPY.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 uppercase">Total Periode EPT</div>
          <div className="text-3xl font-bold text-navy-900 mt-1">{totalPeriods || 0}</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 uppercase">Total Pendaftaran</div>
          <div className="text-3xl font-bold text-navy-900 mt-1">{totalRegistrations || 0}</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 uppercase">Butir Bank Soal</div>
          <div className="text-3xl font-bold text-navy-900 mt-1">{totalQuestions || 0}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-navy-900">Pendaftaran EPT Saya</h2>
          <Link href="/dashboard/register-period" className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-navy-800 text-white">
            + Daftar Periode Baru
          </Link>
        </div>

        {!myRegs || myRegs.length === 0 ? (
          <p className="text-sm text-slate-500">Anda belum mendaftar pada periode EPT mana pun.</p>
        ) : (
          <div className="space-y-3">
            {myRegs.map((reg: any) => (
              <div key={reg.id} className="p-4 border rounded-lg flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-navy-900">{reg.ept_periods?.name}</div>
                  <div className="text-xs text-slate-500">
                    No. Reg: {reg.registration_number} &bull; Sesi: {reg.test_sessions?.name} ({reg.test_sessions?.session_date})
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded text-xs font-semibold bg-amber-50 text-amber-800 uppercase">
                    {reg.status}
                  </span>
                  {reg.status === "verified" && (
                    <Link
                      href={`/exam/${reg.id}`}
                      className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                    >
                      Mulai Ujian
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
