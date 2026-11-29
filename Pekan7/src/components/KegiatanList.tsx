import { parseISO } from 'date-fns';
import { formatWaktu } from '../utils/date';
import { KATEGORI_LABEL, STATUS_LABEL, type Kategori, type Kegiatan } from '../utils/types';

interface KegiatanListProps {
	items: Kegiatan[];
	onEdit: (kegiatan: Kegiatan) => void;
	onFocus: (date: Date) => void;
}

const BADGE: Record<Kategori, string> = {
	kuliah: 'badge-primary',
	tugas: 'badge-secondary',
	organisasi: 'badge-success',
	pribadi: 'badge-warning',
	lainnya: 'badge-error',
};

export default function KegiatanList({ items, onEdit, onFocus }: KegiatanListProps) {
	if (items.length === 0) {
		return (
			<div className="rounded-box bg-base-100 p-8 text-center shadow-sm">
				<p className="text-base-content/60">Tidak ada kegiatan yang cocok.</p>
			</div>
		);
	}

	return (
		<ul className="grid gap-3">
			{items.map((item) => (
				<li key={item.id} className="rounded-box border border-base-300 bg-base-100 p-4 shadow-sm">
					<div className="flex flex-wrap items-center gap-2">
						<span className={`badge badge-sm ${BADGE[item.category]}`}>{KATEGORI_LABEL[item.category]}</span>
						<span className={`badge badge-sm ${item.status === 'selesai' ? 'badge-success' : 'badge-ghost'}`}>
							{STATUS_LABEL[item.status]}
						</span>
					</div>
					<h3 className="mt-2 font-semibold wrap-break-word">{item.title}</h3>
					<p className="mt-1 text-sm text-base-content/70">{formatWaktu(item.start)}</p>
					{item.location && <p className="text-sm text-base-content/60">📍 {item.location}</p>}
					{item.description && <p className="mt-2 line-clamp-2 text-sm">{item.description}</p>}
					<div className="mt-3 flex gap-1">
						<button type="button" className="btn btn-ghost btn-sm" onClick={() => onEdit(item)}>
							Edit
						</button>
						<button type="button" className="btn btn-ghost btn-sm" onClick={() => onFocus(parseISO(item.start))}>
							Lihat di kalender
						</button>
					</div>
				</li>
			))}
		</ul>
	);
}

