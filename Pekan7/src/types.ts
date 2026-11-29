import type { Event } from 'react-big-calendar';

export type Kategori =
	| 'kuliah'
	| 'tugas'
	| 'organisasi'
	| 'pribadi'
	| 'lainnya';

export const KATEGORI: Kategori[] = [
	'kuliah',
	'tugas',
	'organisasi',
	'pribadi',
	'lainnya',
];

export const KATEGORI_LABEL: Record<Kategori, string> = {
	kuliah: 'Kuliah',
	tugas: 'Tugas',
	organisasi: 'Organisasi',
	pribadi: 'Pribadi',
	lainnya: 'Lainnya',
};

export type StatusKegiatan = 'rencana' | 'selesai';

export const STATUS_LABEL: Record<StatusKegiatan, string> = {
	rencana: 'Rencana',
	selesai: 'Selesai',
};

export interface Kegiatan {
	id: number;
	title: string;
	category: Kategori;
	start: string;
	end: string;
	location: string;
	description: string;
	status: StatusKegiatan;
}

export type KegiatanInput = Omit<Kegiatan, 'id'>;

export type FilterStatus = 'semua' | StatusKegiatan;

export interface CalendarEvent extends Event {
	id: number;
	title: string;
	start: Date;
	end: Date;
	resource: Kegiatan;
}
