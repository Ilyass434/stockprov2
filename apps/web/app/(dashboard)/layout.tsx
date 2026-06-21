import { Sidebar } from '@/components/layout/sidebar'
import { AppHeader } from '@/components/layout/app-header'
import { ToastProvider } from '@/components/ui/toast'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
        <Sidebar />
        <div
          className="flex flex-col flex-1 min-h-screen"
          style={{ marginLeft: '250px' }}
        >
          <AppHeader />
          <main className="flex-1 overflow-auto p-6">
            <div className="max-w-[1200px]">{children}</div>
          </main>
        </div>
      </div>
    </ToastProvider>
  )
}
