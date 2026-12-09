const test = require('node:test')
const assert = require('node:assert/strict')
const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = require('fs')
const { tmpdir } = require('os')
const { join } = require('path')
const { formatBackstopSummary, readBackstopReport } = require('./backstop-summary')

test('summarizes Backstop comparisons and escapes failure details', () => {
  const summary = formatBackstopSummary({ tests: [
    { status: 'pass', pair: { label: 'Passing scenario' } },
    { status: 'fail', pair: { label: 'Home <page>', viewportLabel: 'mobile', selector: 'main',
      diff: { misMatchPercentage: '2.5' }, misMatchThreshold: 0.1 } },
    { status: 'fail', pair: { scenario: { label: 'Capture' }, viewport: { label: 'desktop' },
      error: 'Could not load <image>' } },
  ] }, 'https://test.example.org')

  assert.match(summary, /<a href="https:\/\/test\.example\.org\/">https:\/\/test\.example\.org<\/a>/)
  assert.match(summary, /2 of 3 tests failed \(66\.7%\)/)
  assert.match(summary, /Home &lt;page&gt; — mobile — main/)
  assert.match(summary, /Mismatch: 2\.5% \(threshold: 0\.1%\)/)
  assert.match(summary, /Capture — desktop/)
  assert.match(summary, /Could not load &lt;image&gt;/)
  assert.doesNotMatch(summary, /Passing scenario/)
})

test('handles passing and missing reports without claiming a missing run passed', () => {
  assert.match(formatBackstopSummary({ tests: [{ status: 'pass' }] }, 'https://test.example.org'), /0 of 1 tests failed/)
  assert.match(formatBackstopSummary(null, 'https://test.example.org'), /Results unavailable/)
})

test('reads the newest Backstop report and handles invalid or absent files', () => {
  const dir = mkdtempSync(join(tmpdir(), 'backstop-summary-'))
  try {
    const pattern = join(dir, '*/report.json')
    assert.equal(readBackstopReport(pattern), null)
    mkdirSync(join(dir, '20260101'))
    writeFileSync(join(dir, '20260101/report.json'), '{"tests":[]}')
    assert.deepEqual(readBackstopReport(pattern), { tests: [] })
    mkdirSync(join(dir, '20260102'))
    writeFileSync(join(dir, '20260102/report.json'), '{')
    assert.equal(readBackstopReport(pattern), null)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
