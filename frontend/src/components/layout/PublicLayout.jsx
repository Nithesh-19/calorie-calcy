import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import Watermark from '../common/Watermark'

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-dark text-white flex flex-col relative selection:bg-primary selection:text-white">
      <Navbar isPublic />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Watermark />
    </div>
  )
}
