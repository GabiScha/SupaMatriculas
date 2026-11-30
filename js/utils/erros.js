/** Traduz erros do Supabase/rede para mensagens claras em português. */

const TRADUCOES = [
  [/invalid login credentials/i, "E-mail ou senha incorretos. Confira os dados e tente novamente."],
  [/email not confirmed/i, "Seu e-mail ainda não foi confirmado. Procure a secretaria."],
  [/too many requests|rate limit/i, "Muitas tentativas seguidas. Aguarde um instante e tente de novo."],
  [/jwt expired|refresh token/i, "Sua sessão expirou. Entre novamente."],
  [/failed to fetch|networkerror|load failed/i, "Não foi possível conectar ao servidor. Verifique sua internet."],
  [/multiple \(or no\) rows|PGRST116/i, "Seu perfil de acesso não foi encontrado. Procure a secretaria."],
  [/duplicate key|unique constraint|already exists/i, "Já existe um registro com esses dados."],
  [/row-level security|permission denied/i, "Você não tem permissão para realizar esta ação."],
  [/foreign key/i, "Este registro está vinculado a outros dados e não pôde ser salvo."],
];

export function mensagemDeErro(erro, padrao = "Algo deu errado. Tente novamente.") {
  const bruta = typeof erro === "string" ? erro : (erro?.message ?? "");
  for (const [padraoRegex, texto] of TRADUCOES) {
    if (padraoRegex.test(bruta) || padraoRegex.test(erro?.code ?? "")) return texto;
  }
  // Mensagens das regras de negócio já vêm em português dos controllers.
  return bruta || padrao;
}
