import * as yup from 'yup';
import { MAX_TITLE_LENGTH, type TaskInput } from './types';

export const taskSchema = yup.object({
	title: yup
		.string()
		.trim()
		.required('Judul tugas wajib diisi.')
		.max(MAX_TITLE_LENGTH, `Judul maksimal ${MAX_TITLE_LENGTH} karakter.`),
	course: yup.string().trim().default(''),
	deadline: yup.string().default(''),
}) satisfies yup.ObjectSchema<TaskInput>;
