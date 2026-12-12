import type { ArchiveCatalog } from './data'

export type ArchiveCell = { lane: number; row: number }
export type ArchiveNavigation = { axis: 'row' | 'lane'; direction: number } | { cell: ArchiveCell }

// These are initial GPU capacity and physical spacing, not library cardinality.
export const LOOP_COLUMNS = 9
export const LOOP_ROWS = 32
export const COLUMN_SPACING = 5.2
export const ROW_SPACING = 0.62
const POOL_LANES = [0, 1, 2, 3, 4, -2, -1, 5, 6]

export function wrap(value: number, count: number) { return ((value % count) + count) % count }
export function nearestOccurrence(value: number, center: number, period: number) {
  return value + Math.floor((center - value + period / 2) / period) * period
}
export function fileAtCell({ lane, row }: ArchiveCell, catalog: ArchiveCatalog): number {
  const files = catalog.columnFiles(lane)
  return files[wrap(row - 12, files.length)]
}
export function selectionCell(index: number, current: ArchiveCell, navigation: ArchiveNavigation | undefined, catalog: ArchiveCatalog): ArchiveCell {
  if (navigation && 'cell' in navigation) return { ...navigation.cell }
  const next = catalog.fileLocation(index)
  const row = nearestOccurrence(next.row, current.row, catalog.columnFiles(next.lane).length)
  if (navigation?.axis === 'row') return { lane: current.lane, row: current.row + navigation.direction }
  return {
    lane: navigation?.axis === 'lane' ? current.lane + navigation.direction : nearestOccurrence(next.lane, current.lane, catalog.laneCount),
    row,
  }
}
export function poolCell(index: number): ArchiveCell {
  return { lane: POOL_LANES[Math.floor(index / LOOP_ROWS)], row: index % LOOP_ROWS }
}
export function cellKey(cell: ArchiveCell) { return `${cell.lane}:${cell.row}` }
export function sameCell(a: ArchiveCell, b: ArchiveCell) { return a.lane === b.lane && a.row === b.row }
