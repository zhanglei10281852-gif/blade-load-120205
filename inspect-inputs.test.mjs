import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { loadInputs } from './inspect-inputs.mjs'

test('读取设备来件，保持收件顺序和原始载荷', async () => {
  const { site, events } = await loadInputs()
  assert.deepEqual(Object.keys(site), ["parts", "rated", "calibration", "bays", "cycles"])
  assert.deepEqual(events.map(event => event.receivedAt), [45, 49, 52, 75, 81, 83, 87, 89, 91, 95, 98, 104, 124, 131])
  assert.deepEqual(events.filter(event => event.type === "mount").map(event => event.payload), [{"part": "CUT7", "orientation": "up", "clamp": "R3", "sensor": "SG1", "fit": "e4"}, {"part": "CUT8", "orientation": "up", "clamp": "M2", "sensor": "SG3", "fit": "w2"}, {"part": "CUT7", "orientation": "side", "clamp": "R9", "sensor": "SG1", "fit": "e5"}])
})

test('换工作目录仍可查看配套资料', async () => {
  const entry = fileURLToPath(new URL('./inspect-inputs.mjs', import.meta.url))
  const result = spawnSync(process.execPath, [entry], { cwd: tmpdir(), encoding: 'utf8' })
  assert.equal(result.status, 0, result.stderr)
  assert.equal(JSON.parse(result.stdout).frames, 14)
})

test('坏的设备来件报告具体文件和序号', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'device-input-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  await writeFile(join(directory, 'site.json'), '{}')
  await writeFile(join(directory, 'telemetry.json'), '{"events":[{"type":"no-device"}]}')
  await assert.rejects(loadInputs(directory), /telemetry\.json.*第 1 条/u)
})
