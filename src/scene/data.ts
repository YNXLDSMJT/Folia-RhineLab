import type { RhineCollection, RhineSelection, RhineTrack } from '../types'

export interface ArchiveEntry {
  collectionId: string
  track?: RhineTrack
  lane: number
  row: number
}

/** One physical column per LX collection. Empty columns have a non-song card. */
export class ArchiveCatalog {
  collections: RhineCollection[] = []
  records: ArchiveEntry[] = []
  private columns: number[][] = []

  constructor(collections: RhineCollection[] = []) { this.update(collections) }

  update(collections: RhineCollection[]) {
    this.collections = collections
    this.records = []
    this.columns = []
    const append = (collectionId: string, tracks: RhineTrack[], lane: number) => {
      const column: number[] = []
      const entries: Array<RhineTrack | undefined> = tracks.length ? tracks : [undefined]
      entries.forEach((track, offset) => {
        column.push(this.records.length)
        this.records.push({ collectionId, track, lane, row: 12 + offset })
      })
      this.columns.push(column)
    }
    if (collections.length) collections.forEach((collection, lane) => append(collection.id, collection.tracks, lane))
    else append('', [], 0)
  }

  get laneCount() { return this.columns.length }

  columnFiles(lane: number): number[] {
    return this.columns[((lane % this.laneCount) + this.laneCount) % this.laneCount]
  }

  fileLocation(index: number) {
    const entry = this.records[index] ?? this.records[0]
    return { lane: entry.lane, row: entry.row, slot: index }
  }

  selection(index: number): RhineSelection {
    const entry = this.records[index] ?? this.records[0]
    return { collectionId: entry.collectionId, trackId: entry.track?.id ?? '' }
  }

  indexOf(selection: RhineSelection): number {
    const exact = this.records.findIndex(entry => entry.collectionId === selection.collectionId && (entry.track?.id ?? '') === selection.trackId)
    if (exact >= 0) return exact
    const column = this.records.findIndex(entry => entry.collectionId === selection.collectionId)
    return Math.max(0, column)
  }
}
