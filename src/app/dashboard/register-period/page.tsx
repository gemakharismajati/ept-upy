"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function RegisterPeriodPage() {
  const router = useRouter();
  const [periods, setPeriods] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase
        .from("ept_periods")
        .select("*, test_sessions(*)")
        .eq("status", "open_registration");
      setPeriods(data || []);
      setLoading(false);
    }
    load();
  }, []);

  async function handleRegister(periodId: number, sessionId: number) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase.rpc("register_for_session", {
      p_user_id: user.id,
      p_period_id: periodId,
      p_session_id: sessionId,
    });

    if (error) {
      setMsg("Error: " + error.message);
    } else if (data?.success) {
      setMsg("Berhasil mendaftar! Nomor Registrasi: " + data.registration_number);
      setTimeout(() => router.push("/dashboard"), 1500);
    } else {
      setMsg(data?.message || "Gagal mendaftar.");
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Pilih Periode &amp; Sesi EPT</h1>
      {msg && <div className="p-4 rounded-lg bg-navy-50 text-navy-900 text-sm font-medium">{msg}</div>}
      {loading ? (
        <p className="text-sm text-slate-500">Memuat periode...</p>
      ) : (
        <div className="space-y-4">
          {periods.map((p) => (
            <div key={p.id} className="bg-white border rounded-xl p-6">
              <h2 className="font-bold text-lg text-navy-900">{p.name} ({p.code})</h2>
              <p className="text-sm text-slate-600 mb-4">{p.description}</p>
              <div className="grid sm:grid-cols-2 gap-3">
                {p.test_sessions?.map((s: any) => (
                  <div key={s.id} className="border rounded-lg p-4 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-sm">{s.name}</div>
                      <div className="text-xs text-slate-500">
                        {s.session_date} &bull; Kuota: {s.registered_count}/{s.quota}
                      </div>
                    </div>
                    <button
                      disabled={s.registered_count >= s.quota}
                      onClick={() => handleRegister(p.id, s.id)}
                      className="px-3 py-1.5 rounded-lg bg-navy-800 text-white text-xs font-semibold disabled:opacity-40"
                    >
                      {s.registered_count >= s.quota ? "Penuh" : "Pilih Sesi"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
