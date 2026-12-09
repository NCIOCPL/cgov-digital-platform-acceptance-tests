const { appendFileSync, readFileSync } = require('fs')
const glob = require('glob')
const { createTargetLink, formatFailureSummary } = require('../cypress/plugins/summary')

const pageLinks = (pair, target) => {
  const testUrl = pair.url || pair.scenario?.url
  let url
  try {
    url = new URL(testUrl)
    if (!['http:', 'https:'].includes(url.protocol)) return []
  } catch {
    return []
  }

  const links = [{ label: 'Test', url: testUrl }]
  const bases = typeof target === 'string'
    ? [target, target.replace('/automation-installed', '')]
    : []
  const base = bases.find((value) => testUrl.startsWith(value) &&
    ['', '/', '?', '#'].includes(testUrl.charAt(value.length)))
  const path = pair.scenario?.testPath || (base && testUrl.slice(base.length))
  if (typeof path === 'string' && !path.includes('\\') && (path === '' || (path.startsWith('/') && !path.startsWith('//')) || path.startsWith('?') || path.startsWith('#'))) {
    const productionUrl = new URL(`https://www.cancer.gov${path}`)
    if (productionUrl.origin === 'https://www.cancer.gov') {
      links.unshift({ label: 'Production', url: productionUrl.href })
    }
  }
  return links
}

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
    return { state: status === 'pass' ? 'passed' : 'failed', title: [name], displayError: error, links: pageLinks(pair, target) }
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
