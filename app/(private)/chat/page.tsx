"use client";
import { ChatContent } from "@/components/chat/chat-content";
import { ChatSelectionProvider } from "@/components/chat/chat-selection-context";
import { ChatSidebar } from "@/components/chat/chat-sidebar";

export default function Page() {
  return (
    <ChatSelectionProvider>
      <div className="flex h-screen flex-col py-5">
        <div className="flex h-full">
          <ChatContent />
          <ChatSidebar />
        </div>
      </div>
    </ChatSelectionProvider>
  )
}