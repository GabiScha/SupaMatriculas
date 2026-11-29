export class Usuario {
  constructor({ id = null, nome = "", email = "", papel = "" } = {}) {
    this.id = id;
    this.nome = nome;
    this.email = email;
    this.papel = papel;
  }

  autenticar(_senha) {
    throw new Error("Método autenticar() ainda não implementado.");
  }
}
