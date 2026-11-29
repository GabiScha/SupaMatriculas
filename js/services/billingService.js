import { supabase } from "./supabaseClient.js";

export class BillingService {
  constructor(client = supabase) {
    this.client = client;
  }

  async notificarInscricaoSemestre({ alunoId, periodoId, totalDisciplinas }) {
    const { data, error } = await this.client
      .from("billing_notifications")
      .upsert(
        {
          student_id: alunoId,
          period_id: periodoId,
          total_disciplinas: Number(totalDisciplinas),
          status_notificacao: "enviada",
          notified_at: new Date().toISOString(),
        },
        { onConflict: "student_id,period_id" },
      )
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async consultarNotificacoesPorAluno(alunoId, periodoId = null) {
    let query = this.client
      .from("billing_notifications")
      .select("*")
      .eq("student_id", alunoId)
      .order("notified_at", { ascending: false });

    if (periodoId) {
      query = query.eq("period_id", periodoId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
  }
}
