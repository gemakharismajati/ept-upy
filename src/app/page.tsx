import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { BookOpen, Calendar, CheckCircle2, ShieldCheck, Award, Headphones } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = createClient();
  const { data: periods } = await supabase
    .from("ept_periods")
    .select("*, test_sessions(id, name, quota, registered_count, session_date)")
    .eq("status", "open_registration")
    .order("registration_start", { ascending: true });

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <header className="bg-navy-800 text-white sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gold-500 flex items-center justify-center font-bold text-navy-900">
              UPY
            </div>
            <div>
              <div className="font-bold tracking-tight leading-none">EPT UPY</div>
              <div className="text-[11px] text-navy-100">Pusat Bahasa Universitas PGRI Yogyakarta</div>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-200">
            <a href="#tentang" className="hover:text-gold-400">Tentang EPT</a>
            <a href="#periode" className="hover:text-gold-400">Periode Tes</a>
            <a href="#alur" className="hover:text-gold-400">Alur Pendaftaran</a>
            <Link href="/login" className="px-4 py-2 rounded-lg border border-gold-500 text-gold-400 hover:bg-gold-500 hover:text-navy-900 transition">
              Masuk
            </Link>
            <Link href="/register" className="px-4 py-2 rounded-lg bg-gold-500 text-navy-900 font-semibold hover:bg-gold-400 transition">
              Daftar Peserta
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-br from-navy-900 via-navy-800 to-navy-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-gold-500/20 text-gold-400 text-xs font-semibold tracking-wide uppercase mb-4">
              Internet-Based Test (IBT) Resmi
            </span>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
              Integrated English Proficiency Test Management System
            </h1>
            <p className="text-slate-200 text-lg mb-8 leading-relaxed">
              Platform layanan tes kemampuan Bahasa Inggris terpadu Pusat Bahasa Universitas PGRI Yogyakarta. Pendaftaran daring, ujian Listening &amp; Reading terstandar, penilaian otomatis, serta sertifikat terverifikasi QR Code.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/register" className="px-6 py-3 rounded-lg bg-gold-500 text-navy-900 font-bold hover:bg-gold-400 transition">
                Daftar Periode Sekarang
              </Link>
              <a href="#periode" className="px-6 py-3 rounded-lg border border-white/30 hover:bg-white/10 transition font-medium">
                Lihat Jadwal Tersedia
              </a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur p-5 rounded-xl border border-white/15">
              <Headphones className="w-8 h-8 text-gold-400 mb-3" />
              <h3 className="font-semibold mb-1">Listening &amp; Reading</h3>
              <p className="text-xs text-slate-300">Bank soal tervalidasi oleh Item Writer &amp; Reviewer profesional.</p>
            </div>
            <div className="bg-white/10 backdrop-blur p-5 rounded-xl border border-white/15">
              <ShieldCheck className="w-8 h-8 text-gold-400 mb-3" />
              <h3 className="font-semibold mb-1">Autosave &amp; Proctoring</h3>
              <p className="text-xs text-slate-300">Jawaban tersimpan otomatis dengan pemantauan pengawas sesi.</p>
            </div>
            <div className="bg-white/10 backdrop-blur p-5 rounded-xl border border-white/15">
              <Award className="w-8 h-8 text-gold-400 mb-3" />
              <h3 className="font-semibold mb-1">Sertifikat QR Code</h3>
              <p className="text-xs text-slate-300">Verifikasi keaslian sertifikat secara instan melalui tautan publik.</p>
            </div>
            <div className="bg-white/10 backdrop-blur p-5 rounded-xl border border-white/15">
              <BookOpen className="w-8 h-8 text-gold-400 mb-3" />
              <h3 className="font-semibold mb-1">Multi-Periode Dinamis</h3>
              <p className="text-xs text-slate-300">Pemilihan sesi dengan penguncian kuota secara real-time.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Periode Tersedia */}
      <section id="periode" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="mb-10">
          <h2 className="text-2xl font-bold text-navy-800">Periode EPT Dibuka</h2>
          <p className="text-slate-600 mt-1">Pilih periode dan sesi ujian yang tersedia di bawah ini.</p>
        </div>

        {!periods || periods.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
            Belum ada periode pendaftaran yang dibuka saat ini. Silakan periksa kembali secara berkala.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {periods.map((p: any) => (
              <div key={p.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold px-2.5 py-1 rounded bg-navy-50 text-navy-800">{p.code}</span>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded bg-emerald-50 text-emerald-700">Open Registration</span>
                  </div>
                  <h3 className="text-lg font-bold text-navy-900 mb-2">{p.name}</h3>
                  <p className="text-sm text-slate-600 mb-4">{p.description}</p>
                  <div className="space-y-2 text-xs text-slate-600 border-t pt-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gold-600" />
                      <span>Pelaksanaan: {p.test_start_date} s.d. {p.test_end_date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-gold-600" />
                      <span>Kuota Total: {p.total_quota} peserta ({p.test_sessions?.length || 0} sesi)</span>
                    </div>
                  </div>
                </div>
                <Link
                  href="/register"
                  className="mt-6 w-full text-center py-2.5 rounded-lg bg-navy-800 text-white text-sm font-semibold hover:bg-navy-900 transition"
                >
                  Daftar Periode Ini
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-navy-900 text-slate-300 py-8 text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>&copy; {new Date().getFullYear()} Pusat Bahasa Universitas PGRI Yogyakarta. All rights reserved.</div>
          <div className="text-xs text-slate-400">EPT UPY – Integrated English Proficiency Test Management System</div>
        </div>
      </footer>
    </div>
  );
}
