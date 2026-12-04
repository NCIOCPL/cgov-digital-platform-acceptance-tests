const test = require('node:test')
const assert = require('node:assert/strict')
const { createTargetLink, formatFailureSummary, getTestOutputUrl } = require('./summary')

test('groups failed scenarios by feature in expandable sections', () => {
  const summary = formatFailureSummary({
    totalTests: 971,
    totalFailed: 3,
    runs: [
      {
        spec: { relative: 'CMS/NCIDSHomeAndLanding.feature' },
        tests: [
          {
            state: 'failed',
            title: ['Feature title', 'First failing scenario'],
            displayError: 'AssertionError: expected 404 to equal 200\n    at Context.eval (spec.js:12:8)',
          },
          { state: 'passed', title: ['Feature title', 'Passing scenario'] },
          {
            state: 'failed',
            title: ['Feature title', 'Second failing scenario'],
            err: { message: 'expected <h1> to contain "Home"' },
          },
        ],
      },
      {
        spec: { relative: 'CMS/OtherFeature.feature' },
        tests: [{ state: 'failed', title: ['Another failing scenario'] }],
      },
    ],
  }, 'CMS', 'https://ode.example.org', 'https://github.com/NCIOCPL/repo/actions/runs/123/job/456#step:5:1')

  assert.match(summary, /## CMS regression results/)
  assert.match(summary, /\*\*Test target:\*\* <a href="https:\/\/ode\.example\.org\/">https:\/\/ode\.example\.org<\/a>/)
  assert.match(summary, /\*\*Tests:\*\* 3 of 971 tests failed \(0\.3%\)/)
  assert.match(summary, /<a href="https:\/\/github\.com\/NCIOCPL\/repo\/actions\/runs\/123\/job\/456#step:5:1">View test output<\/a>/)
  assert.match(summary, /<summary>NCIDSHomeAndLanding\.feature \(2 failed\)<\/summary>/)
  assert.match(summary, /<li>First failing scenario - <a href="https:\/\/github\.com\/NCIOCPL\/repo\/actions\/runs\/123\/job\/456#step:5:1">View test output<\/a><pre>/)
  assert.match(summary, /<pre><code>AssertionError: expected 404 to equal 200<\/code><\/pre>/)
  assert.match(summary, /<li>Second failing scenario - <a href="https:\/\/github\.com\/NCIOCPL\/repo\/actions\/runs\/123\/job\/456#step:5:1">View test output<\/a><pre>/)
  assert.match(summary, /<pre><code>expected &lt;h1&gt; to contain &quot;Home&quot;<\/code><\/pre>/)
  assert.match(summary, /<summary>OtherFeature\.feature \(1 failed\)<\/summary>/)
  assert.doesNotMatch(summary, /Passing scenario/)
})

test('escapes test names and reports totals when there are no failures', () => {
  const summary = formatFailureSummary({
    totalTests: 1,
    totalFailed: 1,
    runs: [{
      spec: { relative: 'Example.feature' },
      tests: [{
        state: 'failed',
        title: ['<script>alert("x")</script>'],
        err: { message: '<img src=x onerror=alert(1)>' },
      }],
    }],
  }, 'Front-end', 'https://ode.example.org/?a=1&b=2')

  assert.match(summary, /&lt;script&gt;alert\(&quot;x&quot;\)&lt;\/script&gt;/)
  assert.match(summary, /&lt;img src=x onerror=alert\(1\)&gt;/)
  assert.match(summary, /\*\*Test target:\*\* <a href="https:\/\/ode\.example\.org\/\?a=1&amp;b=2">https:\/\/ode\.example\.org\/\?a=1&amp;b=2<\/a>/)
  assert.equal(createTargetLink('javascript:alert(1)'), 'javascript:alert(1)')

  const passingSummary = formatFailureSummary({
    totalTests: 10,
    totalFailed: 0,
    runs: [{ tests: Array.from({ length: 10 }, () => ({ state: 'passed' })) }],
  }, 'CMS', 'https://ode.example.org')
  assert.match(passingSummary, /## CMS regression results/)
  assert.match(passingSummary, /\*\*Tests:\*\* 0 of 10 tests failed \(0\.0%\)/)
  assert.doesNotMatch(passingSummary, /<details>/)
})

test('links to the matching Cypress step in the current workflow job', async () => {
  const environment = {
    GITHUB_API_URL: process.env.GITHUB_API_URL,
    GITHUB_REPOSITORY: process.env.GITHUB_REPOSITORY,
    GITHUB_RUN_ID: process.env.GITHUB_RUN_ID,
    GITHUB_SERVER_URL: process.env.GITHUB_SERVER_URL,
    GITHUB_TOKEN: process.env.GITHUB_TOKEN,
    TEST_STEP_NAME: process.env.TEST_STEP_NAME,
  }
  const originalFetch = global.fetch

  Object.assign(process.env, {
    GITHUB_API_URL: 'https://api.github.com',
    GITHUB_REPOSITORY: 'NCIOCPL/repo',
    GITHUB_RUN_ID: '123',
    GITHUB_SERVER_URL: 'https://github.com',
    GITHUB_TOKEN: 'test-token',
    TEST_STEP_NAME: 'Run tests',
  })
  global.fetch = async (url, options) => {
    assert.match(url, /actions\/runs\/123\/jobs/)
    assert.equal(options.headers.Authorization.split(' ')[0], 'Bearer')
    assert.equal(options.headers.Authorization.split(' ')[1], 'test-token')
    return {
      ok: true,
      json: async () => ({
        jobs: [{
          id: 456,
          steps: [{ name: 'Run tests', number: 5 }],
        }],
      }),
    }
  }

  try {
    assert.equal(
      await getTestOutputUrl(),
      'https://github.com/NCIOCPL/repo/actions/runs/123/job/456#step:5:1'
    )
  } finally {
    global.fetch = originalFetch
    for (const [key, value] of Object.entries(environment)) {
      if (value === undefined) {
        delete process.env[key]
      } else {
        process.env[key] = value
      }
    }
  }
})
