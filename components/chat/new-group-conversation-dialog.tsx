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
import { Input } from "../ui/input";
import { UserPicker } from "./user-picker";
import { createConversation } from "@/lib/chat-actions";
import { useChatSelection } from "./chat-selection-context";
import type { DirectoryUser } from "@/lib/directory-types";

interface NewGroupConversationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewGroupConversationDialog({
  open,
  onOpenChange,
}: NewGroupConversationDialogProps) {
  const { selectConversation } = useChatSelection();
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<DirectoryUser[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  async function handleCreate() {
    if (!name.trim() || selected.length === 0) return;

    setIsCreating(true);
    try {
      const conversation = await createConversation({
        type: "GROUP",
        name: name.trim(),
        participants: selected.map((u) => ({
          userId: u.id,
          userType: u.userType,
        })),
      });
      await mutate("conversations");
      selectConversation(conversation.id);
      setName("");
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
          <DialogTitle>Criar nova conversa em grupo</DialogTitle>
          <DialogDescription>
            Dê um nome ao grupo e escolha os participantes
          </DialogDescription>
        </DialogHeader>

        <Input
          placeholder="Nome do grupo"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {selected.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {selected.map((u) => (
              <button
                key={`${u.userType}-${u.id}`}
                type="button"
                className="rounded-full bg-muted px-2 py-1 text-xs"
                onClick={() =>
                  setSelected((prev) =>
                    prev.filter((p) => !(p.id === u.id && p.userType === u.userType)),
                  )
                }
              >
                {u.name} ×
              </button>
            ))}
          </div>
        )}

        <UserPicker
          allowedTypes={["STUDENT", "EMPLOYEE", "ADMINISTRATOR", "PARTNER"]}
          multiple
          selected={selected}
          onChange={setSelected}
        />

        <Button
          type="button"
          disabled={!name.trim() || selected.length === 0 || isCreating}
          onClick={handleCreate}
        >
          {isCreating ? "Criando..." : "Criar grupo"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}