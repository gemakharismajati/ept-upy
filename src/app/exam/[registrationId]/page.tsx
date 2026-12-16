"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ExamRoomPage() {
  const params = useParams();
  const router = useRouter();
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(3600);
  const [saveStatus, setSaveStatus] = useState("Tersimpan");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadExam() {
      const supabase = createClient();
      const { data } = await supabase
        .from("question_items")
        .select("id, item_code, question_text, question_options(id, option_label, option_text)")
        .eq("status", "approved")
        .order("id", { ascending: true });
      setQuestions(data || []);
    }
    loadExam();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  function selectOption(questionId: number, optionId: number) {
    setSaveStatus("Menyimpan...");
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    setTimeout(() => setSaveStatus("Tersimpan otomatis"), 400);
  }

  async function handleSubmitExam() {
    if (submitting) return;
    setSubmitting(true);
    const res = await fetch("/api/exam/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        registrationId: Number(params.registrationId),
        answers,
      }),
    });
    if (res.ok) {
      router.push("/dashboard/results");
    } else {
      setSubmitting(false);
    }
  }

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const q = questions[currentIdx];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <header className="bg-navy-900 text-white px-6 h-16 flex items-center justify-between sticky top-0 z-20">
        <div className="font-bold">EPT UPY – Ruang Ujian Online</div>
        <div className="flex items-center gap-6 text-sm">
          <span className="text-emerald-400 text-xs">{saveStatus}</span>
          <span className="font-mono font-bold bg-navy-800 px-3 py-1 rounded border border-gold-500 text-gold-400">
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </span>
          <button
            onClick={handleSubmitExam}
            disabled={submitting}
            className="px-4 py-1.5 rounded bg-gold-500 text-navy-900 font-bold text-xs hover:bg-gold-400"
          >
            {submitting ? "Memproses..." : "Selesai & Submit"}
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto w-full p-6 grid md:grid-cols-4 gap-6 flex-1">
        <div className="md:col-span-3 bg-white rounded-xl border p-6 shadow-sm">
          {!q ? (
            <p className="text-slate-500 text-sm">Memuat soal ujian...</p>
          ) : (
            <div>
              <div className="text-xs font-bold text-navy-600 mb-2">
                Soal {currentIdx + 1} dari {questions.length} ({q.item_code})
              </div>
              <p className="text-base font-medium text-slate-900 mb-6">{q.question_text}</p>
              <div className="space-y-3">
                {q.question_options?.map((opt: any) => {
                  const selected = answers[q.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => selectOption(q.id, opt.id)}
                      className={`w-full text-left p-4 rounded-lg border text-sm transition flex items-center gap-3 ${
                        selected
                          ? "border-navy-800 bg-navy-50 font-semibold text-navy-900"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <span className="w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold">
                        {opt.option_label}
                      </span>
                      <span>{opt.option_text}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-between mt-8 pt-4 border-t">
                <button
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => i - 1)}
                  className="px-4 py-2 rounded-lg border text-sm disabled:opacity-40"
                >
                  Sebelumnya
                </button>
                <button
                  disabled={currentIdx === questions.length - 1}
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="px-4 py-2 rounded-lg bg-navy-800 text-white text-sm disabled:opacity-40"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border p-5 h-fit">
          <div className="text-xs font-bold text-slate-600 uppercase mb-3">Navigasi Soal</div>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => setCurrentIdx(idx)}
                className={`h-9 rounded text-xs font-bold border ${
                  idx === currentIdx
                    ? "bg-navy-800 text-white border-navy-800"
                    : answers[item.id]
                    ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                    : "bg-slate-50 text-slate-600"
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
