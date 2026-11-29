import { supabase } from "./supabaseClient.js";

export class CurriculumService {
  constructor(client = supabase) {
    this.client = client;
  }

  async listarCursos() {
    const { data, error } = await this.client
      .from("courses")
      .select("*")
      .order("nome", { ascending: true });

    if (error) throw error;
    return data ?? [];
  }

  async criarCurso({ nome, creditos }) {
    const { data, error } = await this.client
      .from("courses")
      .insert({ nome, creditos: Number(creditos) })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async listarDisciplinas({ professorId = null } = {}) {
    let query = this.client
      .from("subjects")
      .select("*, courses(nome, creditos), profiles(nome, email)")
      .order("codigo", { ascending: true });

    if (professorId) {
      query = query.eq("professor_id", professorId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
  }

  async criarDisciplina({
    courseId,
    professorId = null,
    codigo,
    nome,
    capacidadeMaxima = 60,
    minimoAlunos = 3,
  }) {
    const { data, error } = await this.client
      .from("subjects")
      .insert({
        course_id: courseId,
        professor_id: professorId || null,
        codigo,
        nome,
        capacidade_maxima: Number(capacidadeMaxima),
        minimo_alunos: Number(minimoAlunos),
        status: "aberta",
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async atualizarStatusDisciplina(disciplinaId, novoStatus) {
    const { data, error } = await this.client
      .from("subjects")
      .update({ status: novoStatus })
      .eq("id", disciplinaId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async obterPeriodoAtivo() {
    const { data, error } = await this.client
      .from("enrollment_periods")
      .select("*")
      .eq("ativo", true)
      .order("data_inicio", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async listarPeriodos() {
    const { data, error } = await this.client
      .from("enrollment_periods")
      .select("*")
      .order("data_inicio", { ascending: false });

    if (error) throw error;
    return data ?? [];
  }

  async salvarPeriodoMatricula({
    id = null,
    semestre,
    dataInicio,
    dataFim,
    ativo = true,
  }) {
    const payload = {
      semestre,
      data_inicio: new Date(dataInicio).toISOString(),
      data_fim: new Date(dataFim).toISOString(),
      ativo: Boolean(ativo),
    };

    const query = id
      ? this.client.from("enrollment_periods").update(payload).eq("id", id)
      : this.client.from("enrollment_periods").insert(payload);

    const { data, error } = await query.select().single();
    if (error) throw error;
    return data;
  }
}
