import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { ChatSidebar } from "@/components/chat/chat-sidebar"

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <main>
        {children}
      </main>
    </div>
  )
}