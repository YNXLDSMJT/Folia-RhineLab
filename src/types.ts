// Folia-RhineLab adaptation of Rhine Lab Music (Apache-2.0), derived from RhineLabUI (MIT).
// Removed LX-specific fields.
export interface RhineTrack {
  id: string
  listId: string
  title: string
  artist: string
  album: string
  duration: number
  coverUrl: string
  source: string
}

export interface RhineCollection {
  id: string
  name: string
  kind: 'queue' | 'local' | 'favorite' | 'playlist'
  tracks: RhineTrack[]
}

export interface RhineNowPlaying {
  id: string
  listId: string
  title: string
  artist: string
  album: string
  coverUrl: string
  playing: boolean
  progress: number
  duration: number
}

export interface RhineSelection {
  collectionId: string
  trackId: string
}

