#!/usr/bin/env node
/**
 * dsh-customs-doc-check quickstart — runs the bundled synthetic declaration register through the committed build and compares it with the golden result.
 *
 *   node samples/quickstart/run.mjs            # human-readable summary
 *   node samples/quickstart/run.mjs --json     # the golden shape on stdout
 *   node samples/quickstart/run.mjs --check    # diff against expected/result.json
 *
 * `--check` exits non-zero when the run diverges from
 * `samples/quickstart/expected/result.json`, so the command the READMEs show
 * actually asserts the golden output instead of printing a summary and
 * exiting 0.
 */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as plugin from '../../lib/index.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const mode = process.argv.includes('--check') ? 'check' : process.argv.includes('--json') ? 'json' : 'summary'
const material = await readFile(join(here, 'input', "CD-001-unsafe.json"), 'utf8')

const registered = []
const ctx = { tools: { register: (tool) => { registered.push(tool); return () => {} } } }
plugin.apply(ctx, plugin.Config ? plugin.Config({}) : {})
const tool = registered.find((t) => t.name === plugin.TOOL_NAME)
if (!tool) throw new Error('tool not registered: ' + plugin.TOOL_NAME)

const result = await tool.execute({ material }, { signal: new AbortController().signal })
const summary = {
  tool: tool.name,
  issueCount: result.issueCount,
  summary: result.summary,
  skippedCount: result.skippedCount,
}

const printSummary = (command) => {
  console.log('$ ' + command)
  console.log(tool.name + ': ' + summary.issueCount + ' issue(s) — error ' + summary.summary.error + ', warn ' + summary.summary.warn + ', info ' + summary.summary.info)
  console.log('skipped: ' + summary.skippedCount)
}

if (mode === 'json') {
  process.stdout.write(JSON.stringify(summary, null, 2) + '\n')
} else if (mode === 'check') {
  const expected = JSON.parse(await readFile(join(here, 'expected', 'result.json'), 'utf8'))
  assert.deepEqual(summary, expected, 'quickstart output does not match samples/quickstart/expected/result.json')
  printSummary('node samples/quickstart/run.mjs --check')
  console.log('golden samples/quickstart/expected/result.json matches')
  console.log('quickstart ok')
} else {
  printSummary('node samples/quickstart/run.mjs')
  console.log('run with --check to compare against expected/result.json')
}
