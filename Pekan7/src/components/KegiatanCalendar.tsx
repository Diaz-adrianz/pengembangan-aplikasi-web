import { Calendar, type View } from 'react-big-calendar';
import { localizer } from '../utils/date';
import type { CalendarEvent, Kategori, Kegiatan } from '../utils/types';
import CalendarToolbar from './CalendarToolbar';

interface KegiatanCalendarProps {
	events: CalendarEvent[];
	date: Date;
	view: View;
	onDateChange: (date: Date) => void;
	onViewChange: (view: View) => void;
	onSelectEvent: (kegiatan: Kegiatan) => void;
	onSelectSlot: (date: Date) => void;
}

const WARNA: Record<Kategori, { backgroundColor: string; color: string }> = {
	kuliah: { backgroundColor: '#2563eb', color: '#fff' },
	tugas: { backgroundColor: '#7c3aed', color: '#fff' },
	organisasi: { backgroundColor: '#059669', color: '#fff' },
	pribadi: { backgroundColor: '#d97706', color: '#fff' },
	lainnya: { backgroundColor: '#e11d48', color: '#fff' },
};

export default function KegiatanCalendar({
	events,
	date,
	view,
	onDateChange,
	onViewChange,
	onSelectEvent,
	onSelectSlot,
}: KegiatanCalendarProps) {
	return (
		<div className="rbc-custom rounded-box">
			<Calendar<CalendarEvent>
				localizer={localizer}
				events={events}
				date={date}
				view={view}
				views={['month', 'week', 'day']}
				startAccessor="start"
				endAccessor="end"
				selectable
				popup
				components={{ toolbar: CalendarToolbar }}
				onNavigate={(nextDate, nextView) => {
					onDateChange(nextDate);
					if (nextView) onViewChange(nextView);
				}}
				onView={onViewChange}
				onSelectEvent={(event) => onSelectEvent(event.resource)}
				onSelectSlot={({ start }) => onSelectSlot(start)}
				eventPropGetter={(event: CalendarEvent) => ({
					style: WARNA[event.resource.category],
				})}
				messages={{
					allDay: 'Seharian',
					previous: 'Sebelumnya',
					next: 'Berikutnya',
					today: 'Hari ini',
					month: 'Bulan',
					week: 'Minggu',
					day: 'Hari',
					agenda: 'Agenda',
					date: 'Tanggal',
					time: 'Waktu',
					event: 'Kegiatan',
					noEventsInRange: 'Tidak ada kegiatan pada rentang ini.',
					showMore: (total) => `+${total} lagi`,
				}}
			/>
		</div>
	);
}

