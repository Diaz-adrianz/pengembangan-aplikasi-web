import { parseISO } from 'date-fns';
import { useEffect, useMemo, useState } from 'react';
import type { View } from 'react-big-calendar';
import AppHeader from './components/AppHeader';
import FilterBar from './components/FilterBar';
import KegiatanCalendar from './components/KegiatanCalendar';
import KegiatanList from './components/KegiatanList';
import KegiatanModal from './components/KegiatanModal';
import StatCard from './components/StatCard';
import { formatHariIni, toDateTimeInput } from './utils/date';
import { loadKegiatan, saveKegiatan } from './utils/storage';
import type { CalendarEvent, FilterStatus, Kegiatan, KegiatanInput } from './utils/types';

const APP_NAME = 'MyKegiatan';
const STUDENT_NAME = 'Diaz Adriansyah';
const NIM = '1247050083';

interface ModalState {
	initial: Kegiatan | null;
	defaultStart: Date;
}

export default function App() {
	const [kegiatan, setKegiatan] = useState<Kegiatan[]>(loadKegiatan);
	const [date, setDate] = useState<Date>(new Date());
	const [view, setView] = useState<View>('month');
	const [query, setQuery] = useState('');
	const [status, setStatus] = useState<FilterStatus>('semua');
	const [modal, setModal] = useState<ModalState | null>(null);

	useEffect(() => {
		saveKegiatan(kegiatan);
	}, [kegiatan]);

	const filtered = useMemo(() => {
		const keyword = query.trim().toLowerCase();
		return kegiatan.filter(
			(item) => (status === 'semua' || item.status === status) && item.title.toLowerCase().includes(keyword),
		);
	}, [kegiatan, query, status]);

	const events = useMemo<CalendarEvent[]>(
		() =>
			filtered.map((item) => ({
				id: item.id,
				title: item.title,
				start: parseISO(item.start),
				end: parseISO(item.end),
				resource: item,
			})),
		[filtered],
	);

	const sorted = useMemo(() => [...filtered].sort((a, b) => a.start.localeCompare(b.start)), [filtered]);

	function openCreate(start: Date = new Date()) {
		setModal({ initial: null, defaultStart: start });
	}

	function openEdit(item: Kegiatan) {
		setModal({ initial: item, defaultStart: parseISO(item.start) });
	}

	function handleSave(value: KegiatanInput) {
		const editing = modal?.initial;
		setKegiatan((prev) =>
			editing
				? prev.map((item) => (item.id === editing.id ? { ...item, ...value } : item))
				: [{ id: Date.now(), ...value }, ...prev],
		);
	}

	function handleDelete(id: number) {
		setKegiatan((prev) => prev.filter((item) => item.id !== id));
	}

	function handleFocus(target: Date) {
		setDate(target);
		setView('day');
	}

	function handleEventChange(id: number, start: Date, end: Date) {
		setKegiatan((prev) =>
			prev.map((item) =>
				item.id === id
					? { ...item, start: toDateTimeInput(start), end: toDateTimeInput(end) }
					: item,
			),
		);
	}

	return (
		<div className="min-h-svh bg-base-200">
			<AppHeader appName={APP_NAME} studentName={STUDENT_NAME} nim={NIM} onNew={() => openCreate()} />

			<main className="mx-auto w-full max-w-7xl px-4 py-6">
				<section className="mb-5 flex flex-wrap items-end justify-between gap-3">
					<div>
						<h1 className="text-3xl font-bold">Daftar Kegiatan</h1>
						<p className="text-sm text-base-content/60">
							{formatHariIni(new Date())} · Kelola jadwal dalam satu tampilan kalender.
						</p>
					</div>
				</section>

				<section className="mb-5 grid grid-cols-3 gap-3">
					<StatCard label="Semua" value={kegiatan.length} tone="primary" />
					<StatCard
						label="Rencana"
						value={kegiatan.filter((item) => item.status === 'rencana').length}
						tone="warning"
					/>
					<StatCard
						label="Selesai"
						value={kegiatan.filter((item) => item.status === 'selesai').length}
						tone="success"
					/>
				</section>

				<FilterBar query={query} onQueryChange={setQuery} status={status} onStatusChange={setStatus} />

				<div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
					<section className="rounded-box bg-base-100 p-3 shadow-sm sm:p-4">
						<KegiatanCalendar
							events={events}
							date={date}
							view={view}
							onDateChange={setDate}
							onViewChange={setView}
							onSelectEvent={openEdit}
							onSelectSlot={openCreate}
							onEventChange={handleEventChange}
						/>
					</section>

					<aside className="flex h-120 flex-col gap-3 sm:h-136">
						<h2 className="text-lg font-bold">Agenda</h2>
						<div className="min-h-0 flex-1 overflow-y-auto pr-1">
							<KegiatanList items={sorted} onEdit={openEdit} onFocus={handleFocus} />
						</div>
					</aside>
				</div>
			</main>

			<footer className="footer footer-center bg-base-100 p-5 text-base-content/60">
				<p>
					{APP_NAME} · {STUDENT_NAME} ({NIM}) · Dibuat dengan React, daisyUI, Formik, Yup, date-fns, dan
					react-big-calendar
				</p>
			</footer>

			{modal && (
				<KegiatanModal
					key={modal.initial?.id ?? 'baru'}
					initial={modal.initial}
					defaultStart={modal.defaultStart}
					onClose={() => setModal(null)}
					onSave={handleSave}
					onDelete={handleDelete}
				/>
			)}
		</div>
	);
}

