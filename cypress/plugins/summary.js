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

const formatFailureSummary = (results, suiteName, baseUrl, testOutputUrl) => {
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

      failures.push({ scenario, error: errorMessage })
      failuresBySpec.set(feature, failures)
    }
  }

  const details = [...failuresBySpec].map(([feature, scenarios]) => {
    const cases = scenarios.map(({ scenario, error }) => {
      const outputLink = testOutputUrl
        ? ` - <a href="${escapeHtml(testOutputUrl)}">View test output</a>`
        : ''

      return `<li>${escapeHtml(scenario)}${outputLink}<pre><code>${escapeHtml(error)}</code></pre></li>`
    }).join('\n')

    return `<details>\n<summary>${escapeHtml(feature)} (${scenarios.length} failed)</summary>\n\n<ul>\n${cases}\n</ul>\n</details>`
  })

  const targetLink = createTargetLink(baseUrl)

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

const getTestOutputUrl = async () => {
  const {
    GITHUB_API_URL,
    GITHUB_REPOSITORY,
    GITHUB_RUN_ID,
    GITHUB_SERVER_URL,
    GITHUB_TOKEN,
    TEST_STEP_NAME,
  } = process.env
  const runUrl = `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}`

  try {
    const response = await fetch(
      `${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}/jobs?per_page=100&filter=latest`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: ['Bearer', GITHUB_TOKEN].join(' '),
        },
      }
    )
    if (!response.ok) {
      return runUrl
    }

    const { jobs } = await response.json()
    const job = jobs.find((candidate) =>
      candidate.steps?.some((step) => step.name === TEST_STEP_NAME)
    )
    const step = job?.steps.find((candidate) => candidate.name === TEST_STEP_NAME)

    return job && step
      ? `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}/job/${job.id}#step:${step.number}:1`
      : runUrl
  } catch {
    return runUrl
  }
}

const appendFailureSummary = async (results, suiteName, baseUrl) => {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY
  const failedTests = results?.totalFailed > 0
    || results?.runs?.some((run) => run.tests?.some((test) => test.state === 'failed'))
  const testOutputUrl = failedTests ? await getTestOutputUrl() : ''
  const summary = formatFailureSummary(results, suiteName, baseUrl, testOutputUrl)

  if (summaryPath && summary) {
    appendFileSync(summaryPath, summary)
  }
}

module.exports = {
  appendFailureSummary,
  createTargetLink,
  formatFailureSummary,
  getTestOutputUrl,
}
