import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function ResultsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: results } = await supabase
    .from("test_results")
    .select("*, certificates(certificate_number, verification_token, status)")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Hasil Tes &amp; Sertifikat EPT</h1>
      {!results || results.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border text-slate-500 text-sm">
          Belum ada hasil ujian yang tersedia.
        </div>
      ) : (
        <div className="space-y-4">
          {results.map((r: any) => (
            <div key={r.id} className="bg-white border rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs text-slate-500">Total EPT Score ({r.score_type})</div>
                <div className="text-3xl font-bold text-navy-900">{r.total_score}</div>
                <div className="text-xs text-slate-500 mt-1">
                  Listening: {r.listening_score} &bull; Reading: {r.reading_score}
                </div>
              </div>
              {r.certificates && (
                <div className="text-right">
                  <div className="text-xs font-mono font-semibold text-navy-800 mb-2">
                    {r.certificates.certificate_number}
                  </div>
                  <Link
                    href={`/verify/${r.certificates.verification_token}`}
                    className="px-4 py-2 rounded-lg bg-gold-500 text-navy-900 text-xs font-bold hover:bg-gold-400"
                  >
                    Lihat &amp; Verifikasi Sertifikat QR
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
