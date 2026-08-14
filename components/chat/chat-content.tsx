"use client";

import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { ArrowUpIcon, DotsThreeIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Message, MessageAvatar, MessageContent } from "@/components/ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Bubble, BubbleContent } from "../ui/bubble";

import {
  getConversations,
  getCurrentUserAction,
  getMessages,
  sendChatMessage,
} from "@/lib/chat-actions";
import { useChatSelection } from "./chat-selection-context";
import { createClient } from "@/lib/supabase/client";
import type { MessageDTO } from "@/lib/chat-types";

export function ChatContent() {
  const { selectedConversationId } = useChatSelection();

  const { data: currentUser } = useSWR("current-user", getCurrentUserAction);

  // reaproveita o cache já usado pelo sidebar pra mostrar nome/avatar no header
  const { data: conversations } = useSWR("conversations", getConversations);
  const conversation = conversations?.find(
    (c) => c.id === selectedConversationId,
  );

  const { data: messages, mutate } = useSWR(
    selectedConversationId ? `messages-${selectedConversationId}` : null,
    () => getMessages(selectedConversationId as string),
  );

  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);

  // o backend devolve do mais recente pro mais antigo; a UI precisa do inverso
  const orderedMessages = useMemo(
    () => (messages ? [...messages].reverse() : []),
    [messages],
  );

  useEffect(() => {
    if (!selectedConversationId) return;

    const supabase = createClient();
    const channel = supabase.channel(`conversation:${selectedConversationId}`);

    channel
      .on("broadcast", { event: "new_message" }, ({ payload }) => {
        mutate(
          (current: MessageDTO[] | undefined) => {
            if (!current) return current;
            if (current.some((m) => m.id === (payload as MessageDTO).id)) {
              return current;
            }
            return [payload as MessageDTO, ...current];
          },
          { revalidate: false },
        );
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedConversationId, mutate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedConversationId || !draft.trim() || isSending) return;

    const content = draft.trim();
    setDraft("");
    setIsSending(true);

    try {
      await sendChatMessage(selectedConversationId, content);
      // a própria mensagem enviada volta pelo broadcast; se quiser feedback
      // instantâneo antes da confirmação do servidor, dá pra fazer um
      // append otimista aqui via mutate() antes do await.
    } catch (error) {
      console.error(error);
      setDraft(content);
    } finally {
      setIsSending(false);
    }
  }

  if (!selectedConversationId) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Nenhuma conversa selecionada</EmptyTitle>
            <EmptyDescription>
              Escolha uma conversa na barra lateral para começar
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    );
  }

  const isDirect = conversation?.type === "DIRECT";
  const title =
    (isDirect ? conversation?.otherParticipant?.name : conversation?.name) ??
    (conversation?.type === "GROUP" ? "Grupo sem nome" : "Conversa");
  const avatarUrl = isDirect
    ? conversation?.otherParticipant?.avatarUrl
    : conversation?.avatarUrl;

  return (
    <div className="mx-auto flex h-full w-full flex-col gap-0 overflow-hidden">
      <header className="gap-1 border-b flex justify-between items-center mb-4">
        <div className="flex gap-2 items-center mb-4">
          <Avatar>
            <AvatarImage src={avatarUrl ?? undefined} alt={title} />
            <AvatarFallback>{title.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-0">
            <h1 className="text-lg font-bold">{title}</h1>
          </div>
        </div>
        <div>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button variant="outline" size="icon" aria-label="Mais opções">
                  <DotsThreeIcon />
                </Button>
              }
            />
            <TooltipContent>
              <p>Mais opções</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </header>

      <div className="flex-1 overflow-hidden p-0">
        <MessageScrollerProvider autoScroll>
          <MessageScroller>
            <MessageScrollerViewport>
              <MessageScrollerContent className="p-(--card-spacing)">
                {orderedMessages.map((message) => {
                  const isOwn = currentUser
                    ? message.senderId === currentUser.userId &&
                    message.senderType === currentUser.userType
                    : false;

                  return (
                    <MessageScrollerItem key={message.id} messageId={message.id}>
                      <Message align={isOwn ? "end" : "start"}>
                        {!isOwn && (
                          <MessageAvatar>
                            <Avatar>
                              <AvatarImage src={message.senderAvatarUrl ?? undefined} />
                              <AvatarFallback>
                                {message.senderType.slice(0, 2)}
                              </AvatarFallback>
                            </Avatar>
                          </MessageAvatar>
                        )}
                        <MessageContent>
                          <Bubble variant={isOwn ? "default" : "muted"}>
                            <BubbleContent>{message.content}</BubbleContent>
                          </Bubble>
                        </MessageContent>
                      </Message>
                    </MessageScrollerItem>
                  );
                })}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>
      </div>

      <div className="flex-col gap-2 border-t pt-3">
        <form className="w-full" onSubmit={handleSubmit}>
          <InputGroup>
            <InputGroupInput
              placeholder="Escreva uma mensagem..."
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              autoComplete="off"
            />
            <InputGroupAddon align="block-end" className="pt-1">
              <InputGroupButton
                type="submit"
                variant="default"
                size="icon-sm"
                className="ml-auto"
                disabled={isSending || !draft.trim()}
              >
                <ArrowUpIcon />
                <span className="sr-only">Enviar</span>
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </form>
      </div>
    </div>
  );
}