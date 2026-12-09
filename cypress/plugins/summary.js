const { appendFileSync } = require('fs')
const { basename } = require('path')

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[character]))

const formatFailureSummary = (results, suiteName, baseUrl) => {
  const failuresBySpec = new Map()
  const tests = (results?.runs || []).flatMap((run) => run.tests || [])
  const totalTests = Number.isInteger(results?.totalTests) ? results.totalTests : tests.length
  const totalFailed = Number.isInteger(results?.totalFailed)
    ? results.totalFailed
    : tests.filter((test) => test.state === 'failed').length
  const failureRate = totalTests ? ((totalFailed / totalTests) * 100).toFixed(1) : '0.0'

  for (const run of results?.runs || []) {
    for (const test of run.tests || []) {
      if (test.state !== 'failed') {
        continue
      }

      const feature = basename(run.spec.relative)
      const titles = Array.isArray(test.title) ? test.title.filter(Boolean) : [test.title]
      const scenario = titles[titles.length - 1] || 'Unnamed test'
      const failures = failuresBySpec.get(feature) || []

      const error = test.displayError || test.err?.message || test.err?.stack || 'Assertion details unavailable'
      const errorMessage = String(error).split(/\r?\n/, 1)[0]

      failures.push({ scenario, error: errorMessage, links: test.links || [] })
      failuresBySpec.set(feature, failures)
    }
  }

  const details = [...failuresBySpec].map(([feature, scenarios]) => {
    const cases = scenarios.map(({ scenario, error, links }) =>
      `<li>${escapeHtml(scenario)}${links.map(({ label, url }) => `<br>${escapeHtml(label)}: ${createTargetLink(url)}`).join('')}<pre><code>${escapeHtml(error)}</code></pre></li>`
    ).join('\n')

    return `<details>\n<summary>${escapeHtml(feature)} (${scenarios.length} failed)</summary>\n\n<ul>\n${cases}\n</ul>\n</details>`
  })

  const targetLink = (Array.isArray(baseUrl) ? baseUrl : [baseUrl]).map(createTargetLink).join(', ')

  const testDetails = `${totalFailed} of ${totalTests} tests failed (${failureRate}%)`
  const failureDetails = details.length ? `\n${details.join('\n\n')}\n` : ''

  return `## ${escapeHtml(suiteName)} regression results\n\n**Test target:** ${targetLink}\n\n**Tests:** ${testDetails}\n${failureDetails}\n`
}

const createTargetLink = (baseUrl) => {
  const label = escapeHtml(baseUrl)

  try {
    const url = new URL(baseUrl)
    if (!['http:', 'https:'].includes(url.protocol)) {
      return label
    }

    return `<a href="${escapeHtml(url.href)}">${label}</a>`
  } catch {
    return label
  }
}

const appendFailureSummary = (results, suiteName, baseUrl) => {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY
  const summary = formatFailureSummary(results, suiteName, baseUrl)

  if (summaryPath && summary) {
    appendFileSync(summaryPath, summary)
  }
}

module.exports = {
  appendFailureSummary,
  createTargetLink,
  formatFailureSummary,
}
