import { Menu, UtensilsCrossed, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'

const links = [
  { to: '/', label: 'Beranda' },
  { to: '/meals', label: 'Meals' },
  { to: '/ingredients', label: 'Ingredients' },
]

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-base-200">
      <div className="navbar bg-base-100 shadow-sm">
        <div className="navbar-start">
          <button
            type="button"
            className="btn btn-ghost lg:hidden"
            aria-label="Menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <Link to="/" className="btn btn-ghost text-lg font-bold gap-2">
            <UtensilsCrossed size={20} /> Meal Catalog
          </Link>
        </div>
        <div className="navbar-center hidden lg:flex">
          <ul className="menu menu-horizontal px-1">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.to === '/'}>{link.label}</NavLink>
              </li>
            ))}
          </ul>
        </div>
        <div className="navbar-end">
          <span className="badge badge-outline hidden sm:inline-flex">Pekan 8</span>
        </div>
      </div>

      {menuOpen && (
        <ul className="menu menu-sm bg-base-100 px-4 lg:hidden">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end={link.to === '/'} onClick={() => setMenuOpen(false)}>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      )}

      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <Outlet />
      </main>

      <footer className="footer footer-center bg-base-100 p-6 text-sm">
        <aside>
          <p>Diaz Adriansyah · 1247050083 · Meal Catalog</p>
          <p>Data dari TheMealDB</p>
        </aside>
      </footer>
    </div>
  )
}
