import { createClient } from "@/lib/supabase/server";
import { CheckCircle2, XCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function VerifyCertificatePage({ params }: { params: { token: string } }) {
  const supabase = createClient();
  const { data: cert } = await supabase
    .from("certificates")
    .select("*, profiles(full_name, identity_number), test_results(listening_score, reading_score, total_score)")
    .eq("verification_token", params.token)
    .single();

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white max-w-lg w-full rounded-2xl shadow-lg border p-8 text-center">
        <div className="text-xs font-bold tracking-widest uppercase text-navy-600 mb-2">
          Pusat Bahasa Universitas PGRI Yogyakarta
        </div>
        <h1 className="text-xl font-bold text-navy-900 mb-6">Verifikasi Sertifikat EPT UPY</h1>

        {!cert || cert.status !== "active" ? (
          <div className="p-6 rounded-xl bg-red-50 text-red-700">
            <XCircle className="w-12 h-12 mx-auto mb-2" />
            <div className="font-bold">Sertifikat Tidak Valid / Dicabut</div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center gap-2 font-bold">
              <CheckCircle2 className="w-5 h-5" /> SERTIFIKAT ASLI &amp; TERVERIFIKASI
            </div>
            <div className="text-left bg-slate-50 rounded-xl p-5 space-y-2 text-sm border">
              <div><span className="text-slate-500">Nomor Sertifikat:</span> <strong>{cert.certificate_number}</strong></div>
              <div><span className="text-slate-500">Nama Peserta:</span> <strong>{cert.profiles?.full_name}</strong></div>
              <div><span className="text-slate-500">NIM/NIK:</span> <strong>{cert.profiles?.identity_number || "-"}</strong></div>
              <div><span className="text-slate-500">Skor Total EPT:</span> <strong className="text-navy-900 text-lg">{cert.test_results?.total_score}</strong></div>
              <div><span className="text-slate-500">Tanggal Terbit:</span> <strong>{cert.issued_date}</strong></div>
              <div><span className="text-slate-500">Berlaku Hingga:</span> <strong>{cert.valid_until}</strong></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
