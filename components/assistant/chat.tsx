"use client";

import { useEffect, useState } from "react";
import { ArrowUpIcon, ChatIcon, CircleDashedIcon } from "@phosphor-icons/react";
import useSWR from "swr";

import { createClient } from "@/lib/supabase/client";
import { baseUrl } from "@/lib/constants";

import { Button } from "@/components/ui/button";

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupTextarea,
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

import { sendMessageToAssistant } from "@/lib/actions";
import { ChatMessage, Partner } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Bubble, BubbleContent } from "../ui/bubble";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function ChatWithAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [partnerId, setPartnerId] = useState<string | null>(null);

  useEffect(() => {
    async function getUserId() {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setPartnerId(data.user.id);
      }
    }
    getUserId();
  }, []);

  const { data: partner, isLoading } = useSWR<Partner>(
    partnerId ? `${baseUrl}/partners/${partnerId}` : null,
    fetcher,
  );

  const userAvatarUrl = partner?.avatarUrl;

  if (isLoading || !partnerId) {
    return (
      <p className="mt-4 text-muted-foreground text-center">
        Carregando perfil...
      </p>
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const trimmed = input.trim();
    if (!trimmed || isSending) return;

    setError(null);
    setInput("");
    setIsSending(true);

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      text: trimmed,
    };

    const previousHistory = messages;
    setMessages([...previousHistory, userMessage]);

    try {
      const result = await sendMessageToAssistant(trimmed, previousHistory);

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "model",
        text: result.reply,
      };
      setMessages((current) => [...current, assistantMessage]);
    } catch (err) {
      // Reverte a mensagem otimista em caso de falha
      setMessages(previousHistory);
      setInput(trimmed);
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível enviar a mensagem.",
      );
    } finally {
      setIsSending(false);
    }
  }

  function handleReset() {
    setMessages([]);
    setInput("");
    setError(null);
  }

  return (
    <div className="mx-auto flex h-full w-full flex-col gap-0 overflow-hidden">
      <div className="gap-1 border-b flex justify-between items-center mb-4">
        <div className="flex flex-col gap-1 mb-4">
          <h1 className="text-lg font-bold">Assistente</h1>
          <p className="text-sm text-muted-foreground">Pergunte tudo que estiver relacionado com o CEU.</p>
        </div>
        <div>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Reiniciar conversa"
                  onClick={handleReset}
                  disabled={isSending || messages.length === 0}
                >
                  <CircleDashedIcon />
                </Button>
              }
            />
            <TooltipContent>
              <p>Reiniciar conversa</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div className="flex-1 overflow-hidden p-0">
        {messages.length === 0 && !isSending ? (
          <Empty className="h-full">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ChatIcon />
              </EmptyMedia>
              <EmptyTitle>Nenhuma mensagem ainda</EmptyTitle>
              <EmptyDescription>
                Envie uma mensagem abaixo para começar a conversa.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <MessageScrollerProvider autoScroll>
            <MessageScroller>
              <MessageScrollerViewport>
                <MessageScrollerContent
                  aria-busy={isSending}
                  className="p-(--card-spacing)"
                >
                  {messages.map((message) => (
                    <MessageScrollerItem
                      key={message.id}
                      messageId={message.id}
                      scrollAnchor={message.role === "user"}
                    >
                      <Message align={message.role === "user" ? "end" : "start"}>
                        <MessageAvatar>
                          <Avatar>
                            <AvatarImage
                              src={
                                message.role === "user"
                                  ? userAvatarUrl
                                  : "https://github.com/ceuoficial.png"
                              }
                              alt="@shadcn"
                            />
                            <AvatarFallback>PP</AvatarFallback>
                          </Avatar>
                        </MessageAvatar>
                        <MessageContent>
                          <Bubble
                            variant={message.role === "model" ? "muted" : "default"}
                          >
                            <BubbleContent>{message.text}</BubbleContent>
                          </Bubble>
                        </MessageContent>
                      </Message>
                    </MessageScrollerItem>
                  ))}
                  {isSending && (
                    <MessageScrollerItem messageId="pending" scrollAnchor={false}>
                      <Message align="start">
                        <MessageAvatar>
                          <Avatar>
                            <AvatarImage
                              src="https://github.com/ceuoficial.png"
                              alt="@shadcn"
                            />
                            <AvatarFallback>CN</AvatarFallback>
                          </Avatar>
                        </MessageAvatar>
                        <MessageContent>
                          <Bubble variant="muted">
                            <BubbleContent>
                              <span className="flex items-center gap-1">
                                <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.3s]" />
                                <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.15s]" />
                                <span className="size-1.5 animate-bounce rounded-full bg-current" />
                              </span>
                            </BubbleContent>
                          </Bubble>
                        </MessageContent>
                      </Message>
                    </MessageScrollerItem>
                  )}
                </MessageScrollerContent>
              </MessageScrollerViewport>
              <MessageScrollerButton />
            </MessageScroller>
          </MessageScrollerProvider>
        )}
      </div>

      <div className="flex-col gap-2 border-t pt-3">
        {error && <p className="w-full text-sm text-destructive">{error}</p>}
        <form onSubmit={handleSubmit} className="w-full">
          <InputGroup>
            <InputGroupInput
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  handleSubmit(event);
                }
              }}
              placeholder="Escreva uma mensagem..."
              disabled={isSending}
            />
            <InputGroupAddon align="block-end" className="pt-1">
              <InputGroupButton
                type="submit"
                variant="default"
                size="icon-sm"
                disabled={isSending || !input.trim()}
                className="ml-auto"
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