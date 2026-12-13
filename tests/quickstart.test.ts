import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const expectedPath = path.join(packageRoot, 'samples', 'quickstart', 'expected', 'result.json')
const run = (...args: string[]) =>
  spawnSync(process.execPath, ['samples/quickstart/run.mjs', ...args], {
    cwd: packageRoot,
    encoding: 'utf8',
    // The quickstart reads the committed build, exactly as the READMEs instruct.
  })

describe('bundled quickstart', () => {
  test('--json reproduces the committed golden result', async () => {
    const result = run('--json')
    assert.equal(result.status, 0, result.stderr)
    const expected = JSON.parse(await readFile(expectedPath, 'utf8'))
    assert.deepEqual(JSON.parse(result.stdout), expected)
    expect(expected.tool).toBe('customs_doc_check')
    expect(expected.issueCount).toBe(1)
    expect(expected.summary).toEqual({ error: 0, warn: 1, info: 0 })
    expect(expected.skippedCount).toBe(0)
  })

  test('--check asserts the golden result and reports ok', () => {
    const result = run('--check')
    assert.equal(result.status, 0, result.stderr || result.stdout)
    expect(result.stdout).toContain('customs_doc_check: 1 issue(s) — error 0, warn 1, info 0')
    expect(result.stdout).toContain('skipped: 0')
    expect(result.stdout).toContain('golden samples/quickstart/expected/result.json matches')
    expect(result.stdout).toContain('quickstart ok')
  })

  test('the default run points at --check', () => {
    const result = run()
    assert.equal(result.status, 0, result.stderr)
    expect(result.stdout).toContain('run with --check to compare against expected/result.json')
  })
})
