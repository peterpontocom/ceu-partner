"use client";

import { useState } from "react";
import useSWR from "swr";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Input } from "../ui/input";
import { ConversationListItem } from "./conversation-list-item";
import { Separator } from "../ui/separator";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { getConversations } from "@/lib/chat-actions";
import { useChatSelection } from "./chat-selection-context";
import { NewDirectConversationDialog } from "./new-direct-conversation-dialog";
import { NewGroupConversationDialog } from "./new-group-conversation-dialog";

export function ChatSidebar() {
  const { selectedConversationId, selectConversation } = useChatSelection();
  const [directDialogOpen, setDirectDialogOpen] = useState(false);
  const [groupDialogOpen, setGroupDialogOpen] = useState(false);

  const { data: conversations, isLoading } = useSWR(
    "conversations",
    getConversations,
    { refreshInterval: 15000 },
  );

  return (
    <>
      <Sidebar side="right">
        <SidebarHeader>
          <h1 className="text-lg font-bold">Suas conversas</h1>
          <Input
            placeholder="Pesquisar conversa"
            className="bg-white dark:zinc-900"
          />
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="default" />}>
              Nova conversa
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => setDirectDialogOpen(true)}>
                  Iniciar conversa
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setGroupDialogOpen(true)}>
                  Criar grupo
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu className="gap-3">
              {isLoading && (
                <p className="px-2 text-sm text-muted-foreground">
                  Carregando conversas...
                </p>
              )}
              {conversations?.length === 0 && (
                <p className="px-2 text-sm text-muted-foreground">
                  Nenhuma conversa ainda
                </p>
              )}
              {conversations?.map((conversation) => (
                <SidebarMenuItem key={conversation.id}>
                  <ConversationListItem
                    conversation={conversation}
                    isSelected={conversation.id === selectedConversationId}
                    onSelect={() => selectConversation(conversation.id)}
                  />
                  <Separator />
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter />
      </Sidebar>

      <NewDirectConversationDialog
        open={directDialogOpen}
        onOpenChange={setDirectDialogOpen}
      />
      <NewGroupConversationDialog
        open={groupDialogOpen}
        onOpenChange={setGroupDialogOpen}
      />
    </>
  );
}