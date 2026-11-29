import { addMinutes } from 'date-fns';
import { useFormik } from 'formik';
import { useEffect, useRef } from 'react';
import { toDateTimeInput } from '../date';
import type { Kategori, Kegiatan, KegiatanInput, StatusKegiatan } from '../types';
import { KATEGORI, KATEGORI_LABEL, STATUS_LABEL } from '../types';
import { kegiatanSchema } from '../validation';

interface KegiatanModalProps {
	initial: Kegiatan | null;
	defaultStart: Date;
	onClose: () => void;
	onSave: (value: KegiatanInput) => void;
	onDelete: (id: number) => void;
}

const STATUS: StatusKegiatan[] = ['rencana', 'selesai'];

function FieldError({ message }: { message?: string }) {
	return message ? <span className="mt-1 text-sm text-error">{message}</span> : null;
}

export default function KegiatanModal({
	initial,
	defaultStart,
	onClose,
	onSave,
	onDelete,
}: KegiatanModalProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		if (dialogRef.current && !dialogRef.current.open) {
			dialogRef.current.showModal();
		}
	}, []);

	const formik = useFormik<KegiatanInput>({
		initialValues: initial
			? {
					title: initial.title,
					category: initial.category,
					start: initial.start,
					end: initial.end,
					location: initial.location,
					description: initial.description,
					status: initial.status,
				}
			: {
					title: '',
					category: 'pribadi' as Kategori,
					start: toDateTimeInput(defaultStart),
					end: toDateTimeInput(addMinutes(defaultStart, 60)),
					location: '',
					description: '',
					status: 'rencana' as StatusKegiatan,
				},
		validationSchema: kegiatanSchema,
		onSubmit: (values) => {
			onSave(values);
			dialogRef.current?.close();
		},
	});

	function handleDelete() {
		if (!initial) return;
		if (!window.confirm(`Hapus kegiatan "${initial.title}"?`)) return;
		onDelete(initial.id);
		dialogRef.current?.close();
	}

	const errorInput = (field: 'title' | 'start' | 'end') =>
		formik.touched[field] && formik.errors[field] ? 'input-error' : '';

	return (
		<dialog
			ref={dialogRef}
			className="modal modal-bottom sm:modal-middle"
			onClose={onClose}
		>
			<div className="modal-box max-h-[85vh] max-w-2xl overflow-y-auto">
				<h2 className="mb-4 text-xl font-bold">
					{initial ? 'Edit Kegiatan' : 'Tambah Kegiatan'}
				</h2>
				<form onSubmit={formik.handleSubmit} noValidate className="grid gap-3">
					<label className="block">
						<span className="label mb-1">Nama kegiatan</span>
						<input
							className={`input w-full ${errorInput('title')}`}
							placeholder="Contoh: Rapat evaluasi mingguan"
							{...formik.getFieldProps('title')}
						/>
						<FieldError message={formik.touched.title ? formik.errors.title : undefined} />
					</label>

					<div className="grid gap-3 sm:grid-cols-2">
						<label className="block">
							<span className="label mb-1">Kategori</span>
							<select className="select w-full" {...formik.getFieldProps('category')}>
								{KATEGORI.map((item) => (
									<option key={item} value={item}>
										{KATEGORI_LABEL[item]}
									</option>
								))}
							</select>
						</label>
						<label className="block">
							<span className="label mb-1">Status</span>
							<select className="select w-full" {...formik.getFieldProps('status')}>
								{STATUS.map((item) => (
									<option key={item} value={item}>
										{STATUS_LABEL[item]}
									</option>
								))}
							</select>
						</label>
					</div>

					<div className="grid gap-3 sm:grid-cols-2">
						<label className="block">
							<span className="label mb-1">Mulai</span>
							<input
								type="datetime-local"
								className={`input w-full ${errorInput('start')}`}
								{...formik.getFieldProps('start')}
							/>
							<FieldError message={formik.touched.start ? formik.errors.start : undefined} />
						</label>
						<label className="block">
							<span className="label mb-1">Selesai</span>
							<input
								type="datetime-local"
								className={`input w-full ${errorInput('end')}`}
								{...formik.getFieldProps('end')}
							/>
							<FieldError message={formik.touched.end ? formik.errors.end : undefined} />
						</label>
					</div>

					<label className="block">
						<span className="label mb-1">Lokasi</span>
						<input
							className="input w-full"
							placeholder="Contoh: R.4.11 atau Online"
							{...formik.getFieldProps('location')}
						/>
					</label>

					<label className="block">
						<span className="label mb-1">Keterangan</span>
						<textarea
							className="textarea w-full"
							rows={3}
							{...formik.getFieldProps('description')}
						/>
					</label>

					<div className="modal-action flex-wrap gap-2">
						{initial && (
							<button
								type="button"
								className="btn btn-error btn-outline mr-auto"
								onClick={handleDelete}
							>
								Hapus
							</button>
						)}
						<button
							type="button"
							className="btn btn-ghost"
							onClick={() => dialogRef.current?.close()}
						>
							Batal
						</button>
						<button
							type="submit"
							className="btn btn-primary"
							disabled={formik.isSubmitting}
						>
							Simpan
						</button>
					</div>
				</form>
			</div>
			<form method="dialog" className="modal-backdrop">
				<button type="submit">Tutup</button>
			</form>
		</dialog>
	);
}
