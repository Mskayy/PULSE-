import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

export default function StoreLayout({ children }) {
  return (
    <div className="min-h-dvh flex flex-col bg-ivory text-charcoal">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}

