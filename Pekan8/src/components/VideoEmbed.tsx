import LiteYouTubeEmbed from 'react-lite-youtube-embed'
import { getYouTubeId } from '../lib/youtube'

export default function VideoEmbed({ url }: { url: string }) {
  const id = getYouTubeId(url)
  if (!id) return null

  return (
    <div className="overflow-hidden rounded-box">
      <LiteYouTubeEmbed id={id} title="Video tutorial resep" />
    </div>
  )
}
