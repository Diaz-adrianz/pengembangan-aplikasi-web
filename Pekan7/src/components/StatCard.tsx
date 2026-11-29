interface StatCardProps {
	label: string;
	value: number;
	tone: 'primary' | 'success' | 'warning';
}

const TONE: Record<StatCardProps['tone'], string> = {
	primary: 'text-primary',
	success: 'text-success',
	warning: 'text-warning',
};

export default function StatCard({ label, value, tone }: StatCardProps) {
	return (
		<div className="bg-base-100 rounded-box p-4 shadow-sm">
			<p className="text-xs text-base-content/60">{label}</p>
			<p className={`text-3xl font-bold ${TONE[tone]}`}>{value}</p>
		</div>
	);
}
