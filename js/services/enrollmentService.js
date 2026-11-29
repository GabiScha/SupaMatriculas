import { supabase } from "./supabaseClient.js";

export class EnrollmentService {
  constructor(client = supabase) {
    this.client = client;
  }

  async listarMatriculasDoAluno(alunoId, periodoId = null) {
    let query = this.client
      .from("enrollments")
      .select("*, subjects(id, codigo, nome, status)")
      .eq("student_id", alunoId)
      .order("created_at", { ascending: false });

    if (periodoId) {
      query = query.eq("period_id", periodoId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
  }

  async contarInscritosDisciplina(disciplinaId, periodoId = null) {
    let query = this.client
      .from("enrollments")
      .select("*", { count: "exact", head: true })
      .eq("subject_id", disciplinaId)
      .eq("status", "matriculado");

    if (periodoId) {
      query = query.eq("period_id", periodoId);
    }

    const { count, error } = await query;
    if (error) throw error;
    return count ?? 0;
  }

  async registrarMatricula({ alunoId, disciplinaId, periodoId, tipoOpcao }) {
    const { data, error } = await this.client
      .from("enrollments")
      .insert({
        student_id: alunoId,
        subject_id: disciplinaId,
        period_id: periodoId,
        tipo_opcao: tipoOpcao,
        status: "matriculado",
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async cancelarMatricula(matriculaId) {
    const { data, error } = await this.client
      .from("enrollments")
      .update({ status: "cancelado" })
      .eq("id", matriculaId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async listarAlunosPorDisciplina(disciplinaId, periodoId = null) {
    let query = this.client
      .from("enrollments")
      .select(
        "id, tipo_opcao, status, created_at, profiles(id, nome, email, matricula)",
      )
      .eq("subject_id", disciplinaId)
      .eq("status", "matriculado");

    if (periodoId) {
      query = query.eq("period_id", periodoId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
  }
}
