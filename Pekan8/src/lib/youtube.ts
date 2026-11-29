export function getYouTubeId(url: string): string | null {
  if (!url) return null
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.toLowerCase()
    let id = ''
    if (host === 'youtu.be') id = parsed.pathname.slice(1)
    else if (host === 'youtube.com' || host === 'www.youtube.com' || host === 'm.youtube.com') {
      id = parsed.searchParams.get('v') ?? parsed.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1] ?? ''
    }
    id = id.split('/')[0]
    return /^[A-Za-z0-9_-]{6,}$/.test(id) ? id : null
  } catch {
    return null
  }
}
