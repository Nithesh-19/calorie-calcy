import { Outlet, Link } from 'react-router-dom'
import Navbar from './Navbar'
import Sidebar from './Sidebar'
import Watermark from '../common/Watermark'
import { Bot } from 'lucide-react'

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-dark text-white flex flex-col relative selection:bg-primary selection:text-white">
      {/* Sticky Top Navbar */}
      <Navbar />

      {/* Main Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Collapsible Sidebar */}
        <Sidebar />

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 relative custom-scrollbar">
          <div className="max-w-7xl mx-auto pb-16">
            <Outlet />
          </div>

          {/* Fitness Watermark */}
          <Watermark />
        </main>
      </div>

      {/* Floating AI Coach Button */}
      <Link
        to="/ai-coach"
        className="fixed bottom-6 right-6 z-40 flex items-center space-x-2 px-4 py-3 rounded-full bg-gradient-to-r from-primary to-rose-600 text-white font-semibold shadow-xl shadow-primary/30 hover:shadow-primary/50 hover:scale-105 active:scale-95 transition-all duration-200 group border border-white/20"
        title="Open CALCY AI Fitness Coach"
      >
        <Bot className="w-5 h-5 group-hover:rotate-12 transition-transform" />
        <span className="text-sm tracking-wide hidden sm:inline">Ask AI Coach</span>
      </Link>
    </div>
  )
}
