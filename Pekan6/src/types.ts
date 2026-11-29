// Type alias + union type
export type TaskStatus = 'belum' | 'selesai';

export interface Task {
	id: number;
	title: string;
	course: string;
	deadline: string;
	status: TaskStatus;
}

export type FormMode = 'tambah' | 'edit';

export type TaskInput = Omit<Task, 'id' | 'status'>;

// Primitive types
export const MAX_TITLE_LENGTH: number = 100;
export const DEFAULT_STATUS: TaskStatus = 'belum';

export const isDone = (task: Task): boolean => task.status === 'selesai';

export const isOverdue = (task: Task): boolean => {
	const today: string = new Date().toISOString().slice(0, 10);
	return task.status === 'belum' && task.deadline !== '' && task.deadline < today;
};

// Generics sederhana: update satu item berdasarkan id
export function updateItem<T extends { id: number }>(
	items: T[],
	id: number,
	patch: Partial<T>,
): T[] {
	return items.map((item) => (item.id === id ? { ...item, ...patch } : item));
}
