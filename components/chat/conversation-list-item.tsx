import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import type { ConversationListItemDTO } from "@/lib/chat-types";

interface ConversationListItemProps {
  conversation: ConversationListItemDTO;
  isSelected: boolean;
  onSelect: () => void;
}

export function ConversationListItem({
  conversation,
  isSelected,
  onSelect,
}: ConversationListItemProps) {
  // Para conversas GROUP o backend retorna `name`. Para DIRECT, usamos
  // o nome/avatar da outra pessoa (otherParticipant), vindo do join
  // feito na rota GET /conversations.
  const isDirect = conversation.type === "DIRECT";
  const title =
    (isDirect ? conversation.otherParticipant?.name : conversation.name) ??
    (conversation.type === "GROUP" ? "Grupo sem nome" : "Conversa");
  const avatarUrl = isDirect
    ? conversation.otherParticipant?.avatarUrl
    : conversation.avatarUrl;

  const lastMessage = conversation.lastMessage;
  const preview = lastMessage
    ? (lastMessage.content ?? (lastMessage.attachmentUrl ? "📎 Anexo" : ""))
    : "Nenhuma mensagem ainda";

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors ${isSelected ? "bg-muted" : "hover:bg-muted/50"
        }`}
    >
      <Avatar>
        <AvatarImage src={avatarUrl ?? undefined} alt={title} />
        <AvatarFallback>{title.slice(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-col gap-1">
        <span className="font-medium text-sm">{title}</span>
        <p className="truncate text-xs text-muted-foreground">{preview}</p>
      </div>
    </button>
  );
}