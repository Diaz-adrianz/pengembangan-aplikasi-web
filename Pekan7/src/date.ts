import { format, getDay, parse, parseISO, startOfWeek } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { dateFnsLocalizer } from 'react-big-calendar';

export const localizer = dateFnsLocalizer({
	format,
	parse,
	startOfWeek,
	getDay,
	locales: { id: localeId },
});

export const toDateTimeInput = (date: Date): string =>
	format(date, "yyyy-MM-dd'T'HH:mm");

export const formatWaktu = (value: string): string =>
	format(parseISO(value), 'd MMM yyyy · HH:mm', { locale: localeId });

export const formatHariIni = (date: Date): string =>
	format(date, 'EEEE, d MMMM yyyy', { locale: localeId });
