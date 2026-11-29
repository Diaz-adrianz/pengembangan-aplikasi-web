import * as yup from 'yup';
import {
	KATEGORI,
	type Kategori,
	type KegiatanInput,
	type StatusKegiatan,
} from './types';

export const kegiatanSchema = yup.object({
	title: yup
		.string()
		.trim()
		.required('Nama kegiatan wajib diisi.')
		.max(80, 'Nama kegiatan maksimal 80 karakter.'),
	category: yup
		.mixed<Kategori>()
		.oneOf(KATEGORI, 'Pilih kategori yang valid.')
		.required('Kategori wajib dipilih.'),
	start: yup.string().required('Waktu mulai wajib diisi.'),
	end: yup
		.string()
		.required('Waktu selesai wajib diisi.')
		.test(
			'setelah-mulai',
			'Waktu selesai harus setelah waktu mulai.',
			function (value) {
				if (!value) return true;
				return new Date(value) > new Date(this.parent.start);
			},
		),
	location: yup.string().trim().default(''),
	description: yup.string().trim().default(''),
	status: yup
		.mixed<StatusKegiatan>()
		.oneOf(['rencana', 'selesai'])
		.required(),
}) satisfies yup.ObjectSchema<KegiatanInput>;
