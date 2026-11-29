import { useFormik } from 'formik'
import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useFavorites } from '../context/FavoritesContext'
import type { MealStub } from '../types'
import { noteSchema } from '../validation'

interface FavoriteNoteModalProps {
  open: boolean
  meal: MealStub
  onClose: () => void
}

export default function FavoriteNoteModal({ open, meal, onClose }: FavoriteNoteModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { favorites, upsert } = useFavorites()

  const formik = useFormik({
    initialValues: { note: favorites[meal.idMeal]?.note ?? '' },
    validationSchema: noteSchema,
    enableReinitialize: true,
    onSubmit: (values) => {
      upsert(meal, values.note.trim())
      onClose()
    },
  })

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && typeof dialog.showModal === 'function') dialog.showModal()
    if (!open && typeof dialog.close === 'function') dialog.close()
  }, [open])

  return (
    <dialog ref={dialogRef} className="modal" onClose={onClose}>
      <div className="modal-box">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-bold text-lg">Catatan favorit: {meal.strMeal}</h3>
          <button type="button" className="btn btn-ghost btn-sm btn-square" aria-label="Tutup" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form onSubmit={formik.handleSubmit} className="mt-4 space-y-2">
          <label className="form-control" htmlFor="favorite-note">
            <span className="label-text">Catatan</span>
            <textarea
              id="favorite-note"
              className="textarea textarea-bordered h-28"
              placeholder="Tulis catatan tentang resep ini..."
              {...formik.getFieldProps('note')}
            />
          </label>
          {formik.touched.note && formik.errors.note && (
            <p className="text-error text-sm" role="alert">{formik.errors.note}</p>
          )}
          <div className="modal-action">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Batal</button>
            <button type="submit" className="btn btn-primary">Simpan catatan</button>
          </div>
        </form>
      </div>
    </dialog>
  )
}
