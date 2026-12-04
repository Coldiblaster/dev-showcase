import { CONTEXT_WINDOW } from "@/lib/chat/limits";

import type { ChatMessage } from "./types";

export type ChatPayload = {
  messages: Array<Pick<ChatMessage, "role" | "content">>;
  currentPage: string;
};

/**
 * Monta o corpo enviado para `/api/chat` a partir da conversa do widget.
 *
 * Só seguem as últimas `CONTEXT_WINDOW` mensagens: é o que a rota usa como
 * contexto, e o histórico inteiro estoura o limite do schema a partir da 6ª
 * pergunta. A mensagem de erro exibida no widget não é reenviada, para a IA
 * não tratá-la como algo que ela mesma disse.
 *
 * @param errorText Texto (já traduzido) da mensagem de erro do widget.
 */
export function buildChatPayload(
  messages: ChatMessage[],
  pathname: string,
  errorText: string,
): ChatPayload {
  return {
    messages: messages
      .filter((m) => m.role === "user" || m.content !== errorText)
      .slice(-CONTEXT_WINDOW)
      .map(({ role, content }) => ({ role, content })),
    currentPage: pathname.replace(/^\/(pt-BR|en|es|de)/, "") || "/",
  };
}
