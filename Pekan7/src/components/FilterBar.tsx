import type { FilterStatus } from '../utils/types';

interface FilterBarProps {
	query: string;
	onQueryChange: (value: string) => void;
	status: FilterStatus;
	onStatusChange: (value: FilterStatus) => void;
}

const STATUS: FilterStatus[] = ['semua', 'rencana', 'selesai'];

export default function FilterBar({ query, onQueryChange, status, onStatusChange }: FilterBarProps) {
	return (
		<section className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<input
				type="search"
				className="input w-full sm:max-w-xs"
				placeholder="Cari kegiatan..."
				value={query}
				onChange={(event) => onQueryChange(event.target.value)}
				aria-label="Cari kegiatan"
			/>
			<div role="tablist" className="tabs tabs-box tabs-sm self-start">
				{STATUS.map((value) => (
					<button
						key={value}
						role="tab"
						type="button"
						className={`tab capitalize ${status === value ? 'tab-active' : ''}`}
						onClick={() => onStatusChange(value)}
					>
						{value}
					</button>
				))}
			</div>
		</section>
	);
}

