export function LoadingState() {
  return (
    <div className="flex items-center gap-2 p-6" role="status">
      <span className="loading loading-spinner loading-md" />
      <span>Memuat data...</span>
    </div>
  )
}

export function ErrorState({ message }: { message: string }) {
  return <div className="alert alert-error" role="alert">{message}</div>
}

export function EmptyState({ message }: { message: string }) {
  return <div className="alert" role="status">{message}</div>
}
