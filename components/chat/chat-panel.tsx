import { ChatSelectionProvider } from "./chat-selection-context";
import { ChatSidebar } from "./chat-sidebar";
import { ChatContent } from "./chat-content";

export function ChatPanel() {
  return (
    <div className="flex h-full w-full">
      <ChatContent />
      <ChatSidebar />
    </div>
  );
}