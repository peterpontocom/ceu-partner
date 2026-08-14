"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

interface ChatSelectionContextValue {
  selectedConversationId: string | null;
  selectConversation: (id: string) => void;
}

const ChatSelectionContext = createContext<ChatSelectionContextValue | null>(
  null,
);

export function ChatSelectionProvider({ children }: { children: ReactNode }) {
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(null);

  return (
    <ChatSelectionContext.Provider
      value={{
        selectedConversationId,
        selectConversation: setSelectedConversationId,
      }}
    >
      {children}
    </ChatSelectionContext.Provider>
  );
}

export function useChatSelection() {
  const ctx = useContext(ChatSelectionContext);
  if (!ctx) {
    throw new Error(
      "useChatSelection precisa ser usado dentro de um ChatSelectionProvider",
    );
  }
  return ctx;
}