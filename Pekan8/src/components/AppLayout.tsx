import { Menu, UtensilsCrossed } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';

const links = [
	{ to: '/', label: 'Beranda' },
	{ to: '/meals', label: 'Resep' },
	{ to: '/ingredients', label: 'Bahan' },
	{ to: '/favorites', label: 'Favorit' },
];

export default function AppLayout() {
	return (
		<div className="min-h-screen bg-base-200">
			<div className="navbar bg-base-100 shadow-sm">
				<div className="navbar-start">
					<div className="dropdown lg:hidden">
						<div tabIndex={0} role="button" className="btn btn-ghost btn-circle">
							<Menu size={20} />
						</div>
						<ul
							tabIndex={-1}
							className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow"
						>
							{links.map((link) => (
								<li key={link.to}>
									<NavLink to={link.to} end={link.to === '/'}>
										{link.label}
									</NavLink>
								</li>
							))}
						</ul>
					</div>
					<Link to="/" className="btn btn-ghost text-lg font-bold gap-2">
						<UtensilsCrossed size={20} /> Resep Dahar
					</Link>
				</div>
				<div className="navbar-center hidden lg:flex">
					<ul className="menu menu-horizontal px-1">
						{links.map((link) => (
							<li key={link.to}>
								<NavLink
									className={({ isActive }) => (isActive ? 'bg-base-200 text-accent' : '')}
									to={link.to}
									end={link.to === '/'}
								>
									{link.label}
								</NavLink>
							</li>
						))}
					</ul>
				</div>
				<div className="navbar-end"></div>
			</div>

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
	);
}

