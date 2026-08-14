"use client";

import { ChatWithAssistant } from "@/components/assistant/chat";

export default function Page() {
  return (
    <div className="flex h-screen flex-col py-5">
      <ChatWithAssistant />
    </div>
  )
}