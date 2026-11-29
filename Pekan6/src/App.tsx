import { differenceInCalendarDays, endOfDay, format, formatDistanceStrict, isAfter, parseISO } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { useFormik } from 'formik';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { DayPicker } from 'react-day-picker';
import { loadTasks, saveTasks } from './storage';
import {
	DEFAULT_STATUS,
	MAX_TITLE_LENGTH,
	isDone,
	isOverdue,
	updateItem,
	type Task,
	type TaskInput,
	type TaskStatus,
} from './types';
import { taskSchema } from './validation';

const EMPTY_FORM: TaskInput = { title: '', course: '', deadline: '' };

const COURSES = [
	'Manajemen Proyek Perangkat Lunak',
	'Manajemen Basis Data',
	'Intelegensia Buatan',
	'Interaksi Manusia dan Komputer',
	'Jaringan Komputer',
	'Pemrosesan Bahasa Alami',
	'Pengembangan Aplikasi Mobile',
	'Pengembangan Aplikasi Web',
] as const;

const formatDeadline = (value: string): string =>
	value ? format(new Date(`${value}T00:00:00`), 'd MMMM yyyy', { locale: localeId }) : 'Tanpa tenggat';

const formatRelative = (value: string): string => {
	const deadline = parseISO(value);
	const now = new Date();
	const days = differenceInCalendarDays(deadline, now);

	if (days > 0) return `${days} hari lagi`;
	if (days < 0) return `${Math.abs(days)} hari yang lalu`;

	const end = endOfDay(deadline);
	const distance = formatDistanceStrict(end, now, { locale: localeId });
	return `${distance} ${isAfter(end, now) ? 'lagi' : 'yang lalu'}`;
};

function App() {
	const [tasks, setTasks] = useState<Task[]>(loadTasks);
	const [editingId, setEditingId] = useState<number | null>(null);
	const [filter, setFilter] = useState<'semua' | TaskStatus>('semua');
	const popoverRef = useRef<HTMLDivElement>(null);

	const appName = import.meta.env.VITE_APP_NAME || 'Tugas Kuliah';
	const appVersion = import.meta.env.VITE_APP_VERSION || '0.0.0';
	const today = format(new Date(), 'EEEE, d MMMM yyyy', { locale: localeId });

	const formik = useFormik<TaskInput>({
		initialValues: EMPTY_FORM,
		validationSchema: taskSchema,
		validateOnChange: true,
		onSubmit: (values, helpers) => {
			const clean: TaskInput = {
				title: values.title.trim(),
				course: values.course.trim(),
				deadline: values.deadline,
			};

			if (editingId === null) {
				const newTask: Task = {
					id: Date.now(),
					...clean,
					status: DEFAULT_STATUS,
				};
				setTasks((prev) => [newTask, ...prev]);
			} else {
				setTasks((prev) => updateItem(prev, editingId, clean));
			}
			helpers.resetForm();
			setEditingId(null);
		},
	});

	useEffect(() => {
		saveTasks(tasks);
	}, [tasks]);

	const doneCount = tasks.filter(isDone).length;
	const visibleTasks = tasks.filter((task) => filter === 'semua' || task.status === filter);

	function resetForm() {
		formik.resetForm();
		setEditingId(null);
	}

	function handleSelectDate(date: Date | undefined) {
		formik.setFieldValue('deadline', date ? format(date, 'yyyy-MM-dd') : '');
		popoverRef.current?.hidePopover();
	}

	function handleEdit(task: Task) {
		formik.setValues({
			title: task.title,
			course: task.course,
			deadline: task.deadline,
		});
		setEditingId(task.id);
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	function handleDelete(id: number) {
		if (!window.confirm('Hapus tugas ini?')) return;
		setTasks((prev) => prev.filter((task) => task.id !== id));
		if (editingId === id) resetForm();
	}

	function handleToggle(task: Task) {
		setTasks((prev) =>
			updateItem(prev, task.id, {
				status: task.status === 'selesai' ? 'belum' : 'selesai',
			}),
		);
	}

	return (
		<div className="min-h-svh bg-base-200">
			<header className="navbar bg-base-100 shadow-sm px-4 md:px-10">
				<div className="flex-1">
					<a href="/" className="btn btn-ghost btn-sm">
						← Beranda
					</a>
					<span className="ml-2 text-lg font-bold">{appName}</span>
					<span className="badge badge-ghost badge-sm ml-2">v{appVersion}</span>
				</div>
				<span className="text-xs text-base-content/60 hidden sm:inline">Pekan 6 · TypeScript + Vite</span>
			</header>

			<main className="mx-auto w-full max-w-4xl px-4 py-8">
				<section className="mb-6">
					<h1 className="text-3xl font-bold">Manajemen Tugas Kuliah</h1>
					<p className="text-sm text-base-content/60 mt-1">Hari ini: {today}</p>
				</section>

				<section className="grid grid-cols-3 gap-3 mb-6">
					<div className="stat bg-base-100 rounded-box p-4 shadow-sm">
						<div className="stat-title text-xs">Total</div>
						<div className="stat-value text-2xl">{tasks.length}</div>
					</div>
					<div className="stat bg-base-100 rounded-box p-4 shadow-sm">
						<div className="stat-title text-xs">Selesai</div>
						<div className="stat-value text-2xl text-success">{doneCount}</div>
					</div>
					<div className="stat bg-base-100 rounded-box p-4 shadow-sm">
						<div className="stat-title text-xs">Belum</div>
						<div className="stat-value text-2xl text-warning">{tasks.length - doneCount}</div>
					</div>
				</section>

				<section className="card bg-base-100 shadow-sm mb-6">
					<div className="card-body">
						<h2 className="card-title">{editingId === null ? 'Tambah Tugas' : 'Edit Tugas'}</h2>
						<form onSubmit={formik.handleSubmit} noValidate className="grid gap-3 sm:grid-cols-2">
							<label className="block sm:col-span-2">
								<span className="label mb-1">Judul tugas</span>
								<input
									className={`input w-full ${formik.touched.title && formik.errors.title ? 'input-error' : ''}`}
									maxLength={MAX_TITLE_LENGTH}
									placeholder="Contoh: Laporan praktikum basis data"
									aria-invalid={Boolean(formik.touched.title && formik.errors.title)}
									{...formik.getFieldProps('title')}
								/>
								{formik.touched.title && formik.errors.title && (
									<span className="text-error text-sm mt-1">{formik.errors.title}</span>
								)}
							</label>
							<label className="block">
								<span className="label mb-1">Mata kuliah</span>
								<select className="select w-full" {...formik.getFieldProps('course')}>
									<option value="">Tanpa mata kuliah</option>
									{formik.values.course &&
										!(COURSES as readonly string[]).includes(formik.values.course) && (
											<option value={formik.values.course}>{formik.values.course}</option>
										)}
									{COURSES.map((course) => (
										<option key={course} value={course}>
											{course}
										</option>
									))}
								</select>
							</label>
							<label className="block">
								<span className="label mb-1">Tenggat</span>
								<button
									type="button"
									popoverTarget="rdp-popover"
									className="input w-full text-left"
									style={{ anchorName: '--rdp' } as CSSProperties}
								>
									{formik.values.deadline
										? formatDeadline(formik.values.deadline)
										: 'Pilih tenggat'}
								</button>
							</label>
							<div
								popover="auto"
								id="rdp-popover"
								ref={popoverRef}
								className="dropdown"
								style={{ positionAnchor: '--rdp' } as CSSProperties}
							>
								<DayPicker
									className="react-day-picker"
									mode="single"
									selected={
										formik.values.deadline ? parseISO(formik.values.deadline) : undefined
									}
									onSelect={handleSelectDate}
									locale={localeId}
								/>
								{formik.values.deadline && (
									<button
										type="button"
										className="btn btn-ghost btn-sm m-2"
										onClick={() => handleSelectDate(undefined)}
									>
										Hapus tenggat
									</button>
								)}
							</div>
							<div className="sm:col-span-2 flex gap-2">
								<button type="submit" className="btn btn-primary" disabled={formik.isSubmitting}>
									{editingId === null ? 'Tambah' : 'Simpan Perubahan'}
								</button>
								{editingId !== null && (
									<button type="button" className="btn btn-ghost" onClick={resetForm}>
										Batal
									</button>
								)}
							</div>
						</form>
					</div>
				</section>

				<section>
					<div className="flex flex-wrap items-center justify-between gap-2 mb-3">
						<h2 className="text-xl font-bold">Daftar Tugas</h2>
						<div role="tablist" className="tabs tabs-box tabs-sm">
							{(['semua', 'belum', 'selesai'] as const).map((value) => (
								<button
									key={value}
									role="tab"
									className={`tab capitalize ${filter === value ? 'tab-active' : ''}`}
									onClick={() => setFilter(value)}
								>
									{value}
								</button>
							))}
						</div>
					</div>

					{visibleTasks.length === 0 ? (
						<div className="card bg-base-100 shadow-sm">
							<div className="card-body items-center text-center py-10">
								<p className="text-base-content/60">
									{filter === 'semua'
										? 'Belum ada tugas. Tambahkan tugas pertamamu.'
										: 'Tidak ada tugas dengan status ini.'}
								</p>
							</div>
						</div>
					) : (
						<ul className="grid gap-3">
							{visibleTasks.map((task) => (
								<li key={task.id} className="card bg-base-100 shadow-sm border border-base-300">
									<div className="card-body p-4 flex-row flex-wrap items-start gap-3">
										<input
											type="checkbox"
											className="checkbox checkbox-primary mt-1"
											checked={isDone(task)}
											onChange={() => handleToggle(task)}
											aria-label={`Tandai ${task.title}`}
										/>
										<div className="flex-1 min-w-0">
											<div className="flex flex-wrap items-center gap-2">
												<h3
													className={`font-semibold wrap-break-word ${isDone(task) ? 'line-through opacity-60' : ''}`}
												>
													{task.title}
												</h3>
												<span className={`badge badge-sm ${isDone(task) ? 'badge-success' : 'badge-warning'}`}>
													{isDone(task) ? 'Selesai' : 'Belum Selesai'}
												</span>
												{isOverdue(task) && <span className="badge badge-error badge-sm">Lewat tenggat</span>}
											</div>
											<p className="text-sm text-base-content/70 mt-1">
												{task.course || 'Tanpa mata kuliah'} · {formatDeadline(task.deadline)}
												{!isDone(task) && task.deadline && (
													<span className="text-primary font-medium"> · {formatRelative(task.deadline)}</span>
												)}
											</p>
										</div>
										<div className="flex gap-1">
											<button className="btn btn-ghost btn-sm" onClick={() => handleEdit(task)}>
												Edit
											</button>
											<button className="btn btn-ghost btn-sm text-error" onClick={() => handleDelete(task.id)}>
												Hapus
											</button>
										</div>
									</div>
								</li>
							))}
						</ul>
					)}
				</section>

				<section className="mt-10">
					<h2 className="text-2xl font-bold mb-3">Penjelasan</h2>
					<div className="space-y-2">
						<article className="collapse collapse-arrow bg-base-100 border border-base-300">
							<input type="checkbox" />
							<h3 className="collapse-title font-semibold">Git dan GitHub</h3>
							<div className="collapse-content text-sm text-base-content/70 space-y-2">
								<p>
									Git menyimpan riwayat perubahan lewat commit. Branch dipakai untuk mengerjakan fitur terpisah, lalu
									digabung dengan merge. Bila dua branch mengubah baris yang sama, muncul merge conflict yang
									diselesaikan manual.
								</p>
								<p>
									GitHub menjadi remote: <code>git push</code> mengunggah commit, <code>git pull</code> mengambil
									perubahan terbaru, dan Pull Request meninjau branch sebelum masuk ke branch utama.
								</p>
							</div>
						</article>

						<article className="collapse collapse-arrow bg-base-100 border border-base-300">
							<input type="checkbox" />
							<h3 className="collapse-title font-semibold">npm dan package.json</h3>
							<div className="collapse-content text-sm text-base-content/70 space-y-2">
								<p>
									npm mengelola package. <code>dependencies</code> dipakai saat aplikasi berjalan (react, react-dom,
									formik, yup, date-fns), sedangkan <code>devDependencies</code> hanya untuk pengembangan (vite,
									typescript, eslint, tailwindcss).
								</p>
								<p>
									Formik menangani state form lewat hook <code>useFormik</code>, sedangkan Yup memvalidasi nilai form
									dengan schema: judul wajib diisi dan maksimal {MAX_TITLE_LENGTH} karakter.
								</p>
								<p>
									Tanggal diformat dengan <code>date-fns</code> memakai locale <code>id</code>, misalnya hari ini:{' '}
									{today}. Sisa waktu tenggat memakai <code>formatDistanceStrict</code> dengan akhiran &quot;lagi&quot;
									atau &quot;yang lalu&quot;. Pemilihan tenggat memakai <code>react-day-picker</code> bergaya
									daisyUI dengan locale <code>id</code>.
								</p>
								<p>
									Versi mengikuti semantic versioning <code>major.minor.patch</code>. Tanda <code>^</code> mengizinkan
									update minor dan patch, tanda <code>~</code> hanya patch. Script <code>npm run dev</code>,{' '}
									<code>npm run build</code>, dan <code>npm run preview</code> didefinisikan di package.json.
								</p>
							</div>
						</article>

						<article className="collapse collapse-arrow bg-base-100 border border-base-300">
							<input type="checkbox" />
							<h3 className="collapse-title font-semibold">TypeScript</h3>
							<div className="collapse-content text-sm text-base-content/70 space-y-2">
								<p>
									TypeScript menambahkan tipe statis di atas JavaScript. Proyek ini memakai primitive types (string,
									number, boolean), array <code>Task[]</code>, interface <code>Task</code>, type alias dan union{' '}
									<code>TaskStatus</code>, serta generic <code>updateItem&lt;T&gt;</code>.
								</p>
								<p>
									Pemeriksaan tipe dijalankan oleh <code>tsc -b</code> sebelum build. Tipe hilang saat transpile, jadi
									tidak menambah beban runtime.
								</p>
							</div>
						</article>

						<article className="collapse collapse-arrow bg-base-100 border border-base-300">
							<input type="checkbox" />
							<h3 className="collapse-title font-semibold">Vite</h3>
							<div className="collapse-content text-sm text-base-content/70 space-y-2">
								<p>
									Vite menyediakan dev server cepat dengan HMR (perubahan langsung tampil tanpa reload penuh). Saat{' '}
									<code>npm run build</code>, Vite membundel dan meminimalkan kode ke folder <code>dist</code> yang siap
									diunggah.
								</p>
								<p>Vite memakai esbuild untuk transpile cepat dan Rollup untuk bundling produksi.</p>
							</div>
						</article>

						<article className="collapse collapse-arrow bg-base-100 border border-base-300">
							<input type="checkbox" />
							<h3 className="collapse-title font-semibold">Environment Variables</h3>
							<div className="collapse-content text-sm text-base-content/70 space-y-2">
								<p>
									Konfigurasi non-rahasia seperti nama dan versi aplikasi disimpan di <code>.env</code>, lalu diakses
									lewat <code>import.meta.env</code>. Hanya variabel berawalan <code>VITE_</code> yang ikut ke browser.
								</p>
								<p>
									<code>.env.example</code> didokumentasikan di repository, sedangkan <code>.env</code> masuk{' '}
									<code>.gitignore</code>. Password atau API key rahasia tidak boleh memakai awalan <code>VITE_</code>{' '}
									dan tidak boleh diunggah.
								</p>
							</div>
						</article>

						<article className="collapse collapse-arrow bg-base-100 border border-base-300">
							<input type="checkbox" />
							<h3 className="collapse-title font-semibold">Peran compiler, transpiler, dan bundler</h3>
							<div className="collapse-content text-sm text-base-content/70 space-y-2">
								<p>
									<strong>Compiler</strong> (TypeScript) memeriksa tipe dan melaporkan error sebelum kode dijalankan.{' '}
									<strong>Transpiler</strong> (esbuild di Vite) mengubah TypeScript/JSX menjadi JavaScript yang dipahami
									browser. <strong>Bundler</strong> (Rollup) menggabungkan banyak modul, CSS, dan aset menjadi berkas
									produksi yang efisien.
								</p>
							</div>
						</article>
					</div>
				</section>
			</main>

			<footer className="footer footer-center bg-base-100 text-base-content/60 p-6 mt-8">
				<p>
					{appName} v{appVersion} · Dibuat dengan React, TypeScript, Vite, daisyUI, Formik, dan Yup
				</p>
			</footer>
		</div>
	);
}

export default App;

