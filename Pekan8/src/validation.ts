import * as yup from 'yup'

export const noteSchema = yup.object({
  note: yup
    .string()
    .trim()
    .min(3, 'Catatan minimal 3 karakter.')
    .max(200, 'Catatan maksimal 200 karakter.')
    .required('Catatan wajib diisi.'),
})
