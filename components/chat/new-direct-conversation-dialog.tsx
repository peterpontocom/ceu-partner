"use client";

import { useState } from "react";
import { mutate } from "swr";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { UserPicker } from "./user-picker";
import { createConversation } from "@/lib/chat-actions";
import { useChatSelection } from "./chat-selection-context";
import type { DirectoryUser } from "@/lib/directory-types";
import type { ConversationListItemDTO } from "@/lib/chat-types";

interface NewDirectConversationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewDirectConversationDialog({
  open,
  onOpenChange,
}: NewDirectConversationDialogProps) {
  const { selectConversation } = useChatSelection();
  const [selected, setSelected] = useState<DirectoryUser[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  async function handleCreate() {
    const user = selected[0];
    if (!user) return;

    setIsCreating(true);
    try {
      const conversation = await createConversation({
        type: "DIRECT",
        participants: [{ userId: user.id, userType: user.userType }],
      });

      // Injeta a conversa no cache já com os dados da outra pessoa,
      // pra header/sidebar mostrarem o nome dela imediatamente, sem
      // esperar o backend recarregar a lista (que só traz esse join
      // depois da revalidação).
      await mutate(
        "conversations",
        (current: ConversationListItemDTO[] | undefined) => {
          const optimisticItem: ConversationListItemDTO = {
            id: conversation.id,
            type: "DIRECT",
            name: conversation.name,
            avatarUrl: conversation.avatarUrl,
            createdBy: conversation.createdBy,
            createdByType: conversation.createdByType,
            createdAt: conversation.createdAt,
            myRole: "MEMBER",
            lastReadAt: null,
            lastMessage: null,
            otherParticipant: {
              id: user.id,
              name: user.name,
              avatarUrl: user.avatarUrl,
              userType: user.userType,
            },
          };
          return current
            ? [optimisticItem, ...current.filter((c) => c.id !== conversation.id)]
            : [optimisticItem];
        },
        { revalidate: true },
      );

      selectConversation(conversation.id);
      setSelected([]);
      onOpenChange(false);
    } catch (error) {
      console.error(error);
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nova conversa</DialogTitle>
          <DialogDescription>
            Escolha a pessoa para iniciar a conversa
          </DialogDescription>
        </DialogHeader>

        <UserPicker
          allowedTypes={["STUDENT", "EMPLOYEE", "ADMINISTRATOR", "PARTNER"]}
          multiple={false}
          selected={selected}
          onChange={setSelected}
        />

        <Button
          type="button"
          disabled={selected.length === 0 || isCreating}
          onClick={handleCreate}
        >
          {isCreating ? "Criando..." : "Iniciar conversa"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}