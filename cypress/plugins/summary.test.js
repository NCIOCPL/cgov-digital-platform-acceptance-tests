const test = require('node:test')
const assert = require('node:assert/strict')
const { createTargetLink, formatFailureSummary } = require('./summary')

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
  }, 'CMS', 'https://ode.example.org')

  assert.match(summary, /## CMS regression results/)
  assert.match(summary, /\*\*Test target:\*\* <a href="https:\/\/ode\.example\.org\/">https:\/\/ode\.example\.org<\/a>/)
  assert.match(summary, /\*\*Tests:\*\* 3 of 971 tests failed \(0\.3%\)/)
  assert.match(summary, /<summary>NCIDSHomeAndLanding\.feature \(2 failed\)<\/summary>/)
  assert.match(summary, /<li>First failing scenario<pre>/)
  assert.match(summary, /<pre><code>AssertionError: expected 404 to equal 200<\/code><\/pre>/)
  assert.match(summary, /<li>Second failing scenario<pre>/)
  assert.match(summary, /<pre><code>expected &lt;h1&gt; to contain &quot;Home&quot;<\/code><\/pre>/)
  assert.match(summary, /<summary>OtherFeature\.feature \(1 failed\)<\/summary>/)
  assert.doesNotMatch(summary, /Passing scenario/)
  assert.doesNotMatch(summary, /View test output/)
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
  assert.doesNotMatch(passingSummary, /View test output/)
})

test('links each production smoke test target', () => {
  const summary = formatFailureSummary({ totalTests: 1, totalFailed: 0 }, 'Production smoke', [
    'https://www.cancer.gov', 'https://dceg.cancer.gov',
  ])
  assert.match(summary, /<a href="https:\/\/www\.cancer\.gov\/">https:\/\/www\.cancer\.gov<\/a>/)
  assert.match(summary, /<a href="https:\/\/dceg\.cancer\.gov\/">https:\/\/dceg\.cancer\.gov<\/a>/)
})
