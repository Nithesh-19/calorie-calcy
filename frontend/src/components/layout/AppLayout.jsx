import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Sidebar from './Sidebar'
import Watermark from '../common/Watermark'
import FloatingAICoach from '../common/FloatingAICoach'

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

      {/* Floating Interactive AI Coach Drawer */}
      <FloatingAICoach />
    </div>
  )
}
