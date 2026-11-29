import { supabase } from "./supabaseClient.js";

export class AuthService {
  constructor(client = supabase) {
    this.client = client;
  }

  async login(email, senha) {
    const { data, error } = await this.client.auth.signInWithPassword({
      email,
      password: senha,
    });

    if (error) throw error;

    const perfil = await this.buscarPerfil(data.user.id);
    return { user: data.user, session: data.session, perfil };
  }

  async logout() {
    const { error } = await this.client.auth.signOut();
    if (error) throw error;
  }

  async obterSessaoAtual() {
    const { data, error } = await this.client.auth.getSession();
    if (error) throw error;
    return data.session;
  }

  async buscarPerfil(usuarioId) {
    const { data, error } = await this.client
      .from("profiles")
      .select("*")
      .eq("id", usuarioId)
      .single();

    if (error) throw error;
    return data;
  }
}
