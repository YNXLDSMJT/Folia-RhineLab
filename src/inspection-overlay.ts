import { SCAN_FROM, SCAN_TO, SCAN_CORNERS, type DecryptionFrame } from './scene/decryption'

type ProjectCard = (x: number, y: number) => number[]
type Elements = {
  host: HTMLElement
  marks: SVGSVGElement
  lines: SVGPathElement
  corners: SVGGElement
  point: SVGCircleElement
  label: HTMLElement
  labelValue: HTMLElement
}

/** The reference marks remain on one diagonal in the physical card's plane. */
export function inspectionSegments(frame: DecryptionFrame) {
  const point = (t: number): [number, number] => [
    SCAN_FROM[0] + (SCAN_TO[0] - SCAN_FROM[0]) * t,
    SCAN_FROM[1] + (SCAN_TO[1] - SCAN_FROM[1]) * t,
  ]
  return frame.intervals.map(([from, to]) => [point(from), point(to)] as const)
}

/** Renders after scene.update; owns no clock, frame request or global listener. */
export class InspectionOverlay {
  private readonly markers: SVGRectElement[]
  private disposed = false
  private width = 0
  private height = 0

  constructor(private readonly elements: Elements) {
    this.markers = SCAN_CORNERS.map(() => {
      const marker = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
      marker.setAttribute('width', '8')
      marker.setAttribute('height', '8')
      elements.corners.append(marker)
      return marker
    })
    this.clear()
  }

  render(frame: DecryptionFrame, project: ProjectCard, showLabel: boolean, enabled = true) {
    if (this.disposed) return
    const { host, marks, lines, corners, point, label, labelValue } = this.elements
    const width = host.clientWidth
    const height = host.clientHeight
    marks.dataset.phase = frame.phase
    marks.dataset.referenceTime = frame.time.toFixed(3)
    marks.dataset.enabled = String(enabled)
    if (!enabled || width <= 0 || height <= 0) { this.hide(); return }
    if (this.width !== width || this.height !== height) {
      this.width = width
      this.height = height
      // projectCard returns local CSS pixels; neither devicePixelRatio nor a
      // viewport/stage transform belongs in this shared canvas/SVG coordinate space.
      marks.setAttribute('viewBox', `0 0 ${width} ${height}`)
      label.style.setProperty('--rhine-inspection-scale', String(Math.min(width / 1920, height / 1080)))
    }
    const projected = (x: number, y: number) => {
      const value = project(x, y)
      return Number.isFinite(value[0]) && Number.isFinite(value[1]) ? value : undefined
    }
    lines.setAttribute('d', inspectionSegments(frame).map(([from, to]) => {
      const a = projected(...from)
      const b = projected(...to)
      return a && b ? `M${a[0]},${a[1]}L${b[0]},${b[1]}` : ''
    }).join(''))
    corners.style.opacity = String(frame.markers)
    this.markers.forEach((marker, index) => {
      const [x, y] = SCAN_CORNERS[index]
      const position = frame.markers > 0 ? projected(x, y) : undefined
      marker.style.display = position ? '' : 'none'
      if (position) {
        marker.setAttribute('x', String(position[0] - 4))
        marker.setAttribute('y', String(position[1] - 4))
      }
    })
    const center = frame.point > 0 ? projected((SCAN_FROM[0] + SCAN_TO[0]) / 2, (SCAN_FROM[1] + SCAN_TO[1]) / 2) : undefined
    point.style.opacity = String(center ? frame.point : 0)
    if (center) { point.setAttribute('cx', String(center[0])); point.setAttribute('cy', String(center[1])) }
    marks.style.opacity = frame.intervals.length || frame.markers > 0 || frame.point > 0 ? '1' : '0'
    label.style.opacity = String(showLabel ? frame.label : 0)
    labelValue.style.opacity = String(frame.labelValue)
  }

  clear() {
    if (this.disposed) return
    this.elements.marks.dataset.phase = 'waiting'
    this.elements.marks.dataset.referenceTime = '-1.000'
    this.elements.marks.dataset.enabled = 'false'
    this.hide()
  }

  dispose() {
    this.clear()
    this.markers.forEach(marker => marker.remove())
    this.disposed = true
  }

  private hide() {
    const { marks, lines, corners, point, label, labelValue } = this.elements
    marks.style.opacity = '0'
    lines.setAttribute('d', '')
    corners.style.opacity = '0'
    point.style.opacity = '0'
    label.style.opacity = '0'
    labelValue.style.opacity = '0'
  }
}
