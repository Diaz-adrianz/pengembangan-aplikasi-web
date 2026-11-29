interface AppHeaderProps {
	appName: string;
	studentName: string;
	nim: string;
	onNew: () => void;
}

export default function AppHeader({
	appName,
	studentName,
	nim,
	onNew,
}: AppHeaderProps) {
	return (
		<header className="navbar bg-base-100 shadow-sm px-4 md:px-8">
			<div className="flex flex-1 items-center gap-3">
				<div className="grid size-10 place-items-center rounded-box bg-primary font-bold text-primary-content">
					MK
				</div>
				<div className="grid leading-tight">
					<span className="text-lg font-bold">{appName}</span>
					<span className="text-xs text-base-content/60">
						{studentName} · {nim}
					</span>
				</div>
			</div>
			<nav className="flex items-center gap-2">
				<a href="/" className="btn btn-ghost btn-sm hidden sm:inline-flex">
					Beranda
				</a>
				<button type="button" className="btn btn-primary btn-sm" onClick={onNew}>
					+ Kegiatan Baru
				</button>
			</nav>
		</header>
	);
}
