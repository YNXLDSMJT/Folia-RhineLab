import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import vm from 'node:vm'
const require = createRequire(import.meta.url)
// Folia-RhineLab adaptation of Rhine Lab Music tests (Apache-2.0). Use the same builder as the mod.
const {transformSync} = require('esbuild')
const THREE = require('three')

function element() {
  return {
    attributes: {}, dataset: {}, children: [], style: { setProperty(key, value) { this[key] = value } },
    setAttribute(key, value) { this.attributes[key] = value },
    append(child) { child.parent = this; this.children.push(child) },
    remove() { this.parent?.children.splice(this.parent.children.indexOf(this), 1) },
  }
}
function load(file, dependencies = {}) {
  const module = { exports: {} }
  const source = transformSync(readFileSync(new URL(file, import.meta.url), 'utf8'), {loader:'ts',format:'cjs',target:'es2022'}).code
  vm.runInNewContext(source, { module, exports: module.exports, require: name => dependencies[name], document: { createElementNS: element } }, { filename: file })
  return module.exports
}
const decryption = load('scene/decryption.ts')
const { InspectionOverlay, inspectionSegments } = load('inspection-overlay.ts', { './scene/decryption': decryption })
function harness() {
  const elements = { host: { clientWidth: 1280, clientHeight: 720 }, marks: element(), lines: element(), corners: element(), point: element(), label: element(), labelValue: element() }
  const model = new THREE.Group()
  model.position.set(-2.2, 0.6, -0.4)
  model.rotation.y = 0.25
  const camera = new THREE.PerspectiveCamera(36, 1280 / 720, 0.1, 100)
  camera.position.set(2, 3, 16)
  camera.lookAt(0, 1, 0)
  camera.updateMatrixWorld(true)
  const project = (x, y) => {
    model.updateMatrixWorld(true)
    const p = model.localToWorld(new THREE.Vector3(x, y, 0.255)).project(camera)
    return [(p.x + 1) * elements.host.clientWidth / 2, (1 - p.y) * elements.host.clientHeight / 2]
  }
  return { ...elements, overlay: new InspectionOverlay(elements), model, camera, project }
}
const pathBetween = (project, a, b) => `M${project(...a).join(',')}L${project(...b).join(',')}`

test('inspection lines join, hold and retract on the original single model-space diagonal', () => {
  const early = inspectionSegments(decryption.decryptionFrame(34.64))
  assert.equal(early.length, 2)
  assert.equal(early[0][0][0], decryption.SCAN_FROM[0])
  assert.equal(early[1][1][0], decryption.SCAN_TO[0])
  assert.ok(early[0][1][0] < early[1][0][0])
  const h = harness()
  const connected = decryption.decryptionFrame(36.4)
  h.overlay.render(connected, h.project, false)
  assert.equal(h.lines.attributes.d, pathBetween(h.project, decryption.SCAN_FROM, decryption.SCAN_TO))
  assert.equal(h.marks.dataset.phase, 'connected')
  assert.equal(h.marks.style.opacity, '1')
  assert.equal(h.label.style.opacity, '0', 'interactive details do not show the cinematic caption')
  assert.equal(h.corners.children.length, 4)
  const [x, y] = h.project(...decryption.SCAN_CORNERS[0])
  assert.equal(h.corners.children[0].attributes.x, String(x - 4))
  assert.equal(h.corners.children[0].attributes.y, String(y - 4))
  const retracting = inspectionSegments(decryption.decryptionFrame(38.12))
  assert.equal(retracting.length, 1)
  assert.ok(retracting[0][0][0] > decryption.SCAN_FROM[0])
  assert.ok(retracting[0][1][0] < decryption.SCAN_TO[0])
  h.overlay.dispose()
})

test('camera movement, card rotation and viewport resize reproject the line without a second clock', () => {
  const h = harness()
  const frame = decryption.decryptionFrame(36.4)
  h.overlay.render(frame, h.project, true)
  const initial = h.lines.attributes.d
  assert.equal(h.label.style.opacity, '1')
  h.model.rotation.y = -0.42
  h.model.position.x += 1.2
  h.camera.position.x -= 3
  h.camera.lookAt(0, 1, 0)
  h.camera.updateMatrixWorld(true)
  h.host.clientWidth = 828
  h.host.clientHeight = 580
  h.camera.aspect = 828 / 580
  h.camera.updateProjectionMatrix()
  h.overlay.render(frame, h.project, true)
  assert.equal(h.marks.attributes.viewBox, '0 0 828 580')
  assert.notEqual(h.lines.attributes.d, initial)
  assert.equal(h.lines.attributes.d, pathBetween(h.project, decryption.SCAN_FROM, decryption.SCAN_TO))
  assert.equal(h.marks.dataset.referenceTime, '36.400')
  h.overlay.dispose()
})

test('the same scene frame clears the line when glass and document clarity begin', () => {
  const h = harness()
  const before = decryption.decryptionFrame(38.83)
  h.overlay.render(before, h.project, false)
  assert.equal(before.clarity, 0)
  assert.ok(h.lines.attributes.d.length > 0)
  const reveal = decryption.decryptionFrame(38.9)
  h.overlay.render(reveal, h.project, false)
  assert.ok(reveal.clarity > 0)
  assert.equal(h.marks.dataset.phase, 'revealing')
  assert.equal(h.lines.attributes.d, '')
  assert.ok(Number(h.point.style.opacity) > 0)
  h.overlay.render(decryption.decryptionFrame(39.56), h.project, false)
  assert.equal(h.marks.style.opacity, '0')
  assert.equal(h.lines.attributes.d, '')
  h.overlay.dispose()
})

test('reduced motion, close/reopen, failure and disposal cannot retain stale inspection marks', () => {
  const h = harness()
  const frame = decryption.decryptionFrame(36.4)
  h.overlay.render(frame, h.project, true)
  h.overlay.render(frame, h.project, true, false)
  assert.equal(h.marks.style.opacity, '0')
  assert.equal(h.lines.attributes.d, '')
  assert.equal(h.label.style.opacity, '0')
  h.overlay.render(frame, h.project, false)
  h.overlay.clear()
  assert.equal(h.marks.dataset.phase, 'waiting')
  assert.equal(h.lines.attributes.d, '')
  h.overlay.render(decryption.decryptionFrame(34.5), h.project, false)
  assert.equal(h.marks.dataset.phase, 'joining')
  assert.ok(h.lines.attributes.d.length > 0)
  h.host.clientHeight = 0
  h.overlay.render(frame, h.project, true)
  assert.equal(h.marks.style.opacity, '0')
  h.host.clientHeight = 720
  h.overlay.render(frame, () => [NaN, Infinity], false)
  assert.equal(h.lines.attributes.d, '')
  h.overlay.dispose()
  assert.equal(h.corners.children.length, 0)
  h.overlay.render(frame, h.project, true)
  assert.equal(h.marks.style.opacity, '0')
})
