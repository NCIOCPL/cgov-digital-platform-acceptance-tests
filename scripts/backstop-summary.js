const { appendFileSync, readFileSync } = require('fs')
const glob = require('glob')
const { createTargetLink, formatFailureSummary } = require('../cypress/plugins/summary')

const formatBackstopSummary = (report, target) => {
  if (!Array.isArray(report?.tests)) {
    return `## Visual regression results\n\n**Test target:** ${createTargetLink(target)}\n\nResults unavailable: Backstop did not produce a readable report.\n`
  }

  const tests = report.tests.map(({ status, pair = {} }) => {
    const name = [pair.label || pair.scenario?.label || 'Unnamed scenario',
      pair.viewportLabel || pair.viewport?.label, pair.selector].filter(Boolean).join(' — ')
    const mismatch = pair.diff?.misMatchPercentage
    const error = pair.error || (mismatch != null && mismatch !== ''
      ? `Mismatch: ${mismatch}% (threshold: ${pair.misMatchThreshold}%)`
      : 'Comparison details unavailable')
    return { state: status === 'pass' ? 'passed' : 'failed', title: [name], displayError: error }
  })

  return formatFailureSummary({
    totalTests: tests.length,
    totalFailed: tests.filter((test) => test.state === 'failed').length,
    runs: [{ spec: { relative: 'Visual comparisons' }, tests }],
  }, 'Visual', target)
}

const readBackstopReport = (pattern) => {
  const reportPath = glob.sync(pattern).sort().pop()
  try {
    return reportPath ? JSON.parse(readFileSync(reportPath, 'utf8')) : null
  } catch {
    return null
  }
}

if (require.main === module && process.env.GITHUB_STEP_SUMMARY) {
  const report = readBackstopReport('backstop_data/test/*/report.json')
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, formatBackstopSummary(report, process.env.TEST_TARGET))
}

module.exports = { formatBackstopSummary, readBackstopReport }
