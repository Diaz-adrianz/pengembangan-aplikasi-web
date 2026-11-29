import type { ToolbarProps, View } from 'react-big-calendar';
import type { CalendarEvent } from '../types';

const VIEWS: { value: View; label: string }[] = [
	{ value: 'month', label: 'Bulan' },
	{ value: 'week', label: 'Minggu' },
	{ value: 'day', label: 'Hari' },
];

export default function CalendarToolbar({
	label,
	view,
	onNavigate,
	onView,
}: ToolbarProps<CalendarEvent>) {
	return (
		<div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<div className="flex items-center gap-2">
				<div className="join">
					<button
						type="button"
						className="btn btn-sm join-item"
						onClick={() => onNavigate('PREV')}
						aria-label="Sebelumnya"
					>
						‹
					</button>
					<button
						type="button"
						className="btn btn-sm join-item"
						onClick={() => onNavigate('TODAY')}
					>
						Hari ini
					</button>
					<button
						type="button"
						className="btn btn-sm join-item"
						onClick={() => onNavigate('NEXT')}
						aria-label="Berikutnya"
					>
						›
					</button>
				</div>
				<h2 className="text-lg font-bold capitalize">{label}</h2>
			</div>
			<div role="tablist" className="tabs tabs-box tabs-sm self-start">
				{VIEWS.map((item) => (
					<button
						key={item.value}
						type="button"
						role="tab"
						className={`tab ${view === item.value ? 'tab-active' : ''}`}
						onClick={() => onView(item.value)}
					>
						{item.label}
					</button>
				))}
			</div>
		</div>
	);
}
