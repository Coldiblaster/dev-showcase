/**
 * Limites do chat compartilhados entre o widget e a rota `/api/chat`.
 *
 * Ficam num lugar só porque os dois lados precisam concordar: quando o widget
 * mandava o histórico inteiro, a rota recusava a conversa a partir da 6ª
 * pergunta (6 perguntas + 5 respostas passam do limite do schema).
 */

/** Perguntas por sessão do widget; depois disso o input trava. */
export const MAX_USER_MESSAGES = 10;

/** Mensagens (usuário + assistente) que a rota aceita por requisição. */
export const MAX_PAYLOAD_MESSAGES = 10;

/** Mensagens mais recentes que viram contexto da IA; é tudo que o widget envia. */
export const CONTEXT_WINDOW = 6;
