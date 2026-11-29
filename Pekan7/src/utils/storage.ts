import { addDays, setHours, setMinutes } from 'date-fns';
import { toDateTimeInput } from './date';
import type { Kegiatan } from './types';

const STORAGE_KEY = 'mykegiatan.events';

const pada = (hari: number, jam: number, menit = 0): string =>
	toDateTimeInput(setMinutes(setHours(addDays(new Date(), hari), jam), menit));

const CONTOH: Kegiatan[] = [
	{
		id: 1,
		title: 'Kuliah Pengembangan Aplikasi Web',
		category: 'kuliah',
		start: pada(0, 15, 30),
		end: pada(0, 18),
		location: 'R.4.11',
		description: 'Pertemuan mingguan dan pembahasan tugas.',
		status: 'rencana',
	},
	{
		id: 2,
		title: 'Konsultasi tugas Pekan 7',
		category: 'tugas',
		start: pada(1, 10),
		end: pada(1, 11, 30),
		location: 'Perpustakaan',
		description: 'Finalisasi komponen kalender.',
		status: 'rencana',
	},
	{
		id: 3,
		title: 'Rapat organisasi',
		category: 'organisasi',
		start: pada(3, 19),
		end: pada(3, 20),
		location: 'Online',
		description: '',
		status: 'selesai',
	},
];

export function loadKegiatan(): Kegiatan[] {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (raw === null) return CONTOH;
		return JSON.parse(raw) as Kegiatan[];
	} catch {
		return CONTOH;
	}
}

export function saveKegiatan(items: Kegiatan[]): void {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

