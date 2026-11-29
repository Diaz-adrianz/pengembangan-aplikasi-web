import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="text-center py-20">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="my-3">Halaman tidak ditemukan.</p>
      <Link to="/" className="btn btn-primary">Kembali ke beranda</Link>
    </div>
  )
}
