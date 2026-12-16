import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { registrationId, answers } = await request.json();

  const { data: reg } = await supabase
    .from("registrations")
    .select("*")
    .eq("id", registrationId)
    .eq("user_id", user.id)
    .single();

  if (!reg) return NextResponse.json({ error: "Registrasi tidak ditemukan" }, { status: 404 });

  // Ambil kunci jawaban di server (tidak pernah dikirim ke browser peserta)
  const { data: correctOptions } = await supabase
    .from("question_options")
    .select("id, question_item_id")
    .eq("is_correct", true);

  const correctMap = new Map<number, number>();
  correctOptions?.forEach((o) => correctMap.set(o.question_item_id, o.id));

  let correctCount = 0;
  const totalQuestions = correctMap.size || 1;
  Object.entries(answers || {}).forEach(([qId, optId]) => {
    if (correctMap.get(Number(qId)) === Number(optId)) correctCount++;
  });

  const rawScore = Math.round((correctCount / totalQuestions) * 100);

  // Simpan Attempt, Result, dan Certificate
  const { data: attempt } = await supabase
    .from("test_attempts")
    .upsert({
      registration_id: reg.id,
      user_id: user.id,
      test_session_id: reg.test_session_id,
      status: "submitted",
      expires_at: new Date().toISOString(),
      submitted_at: new Date().toISOString(),
    }, { onConflict: "registration_id" })
    .select()
    .single();

  if (attempt) {
    const { data: result } = await supabase
      .from("test_results")
      .upsert({
        test_attempt_id: attempt.id,
        user_id: user.id,
        reading_correct: correctCount,
        reading_total: totalQuestions,
        reading_score: rawScore,
        total_score: rawScore,
        score_type: "raw",
        is_published: true,
      }, { onConflict: "test_attempt_id" })
      .select()
      .single();

    if (result) {
      const certNum = `CERT/PB-UPY/${new Date().getFullYear()}/${String(result.id).padStart(4, "0")}`;
      await supabase.from("certificates").upsert({
        test_result_id: result.id,
        user_id: user.id,
        certificate_number: certNum,
        status: "active",
      }, { onConflict: "test_result_id" });
    }
  }

  return NextResponse.json({ success: true, score: rawScore });
}
