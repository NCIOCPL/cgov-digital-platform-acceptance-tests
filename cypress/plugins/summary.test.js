const test = require('node:test')
const assert = require('node:assert/strict')
const { formatFailureSummary } = require('./summary')

test('groups failed scenarios by feature in expandable sections', () => {
  const summary = formatFailureSummary({
    runs: [
      {
        spec: { relative: 'CMS/NCIDSHomeAndLanding.feature' },
        tests: [
          { state: 'failed', title: ['Feature title', 'First failing scenario'] },
          { state: 'passed', title: ['Feature title', 'Passing scenario'] },
          { state: 'failed', title: ['Feature title', 'Second failing scenario'] },
        ],
      },
      {
        spec: { relative: 'CMS/OtherFeature.feature' },
        tests: [{ state: 'failed', title: ['Another failing scenario'] }],
      },
    ],
  }, 'CMS', 'https://ode.example.org')

  assert.match(summary, /## CMS regression failures/)
  assert.match(summary, /\*\*Test target:\*\* https:\/\/ode\.example\.org/)
  assert.match(summary, /<summary>NCIDSHomeAndLanding\.feature \(2 failed\)<\/summary>/)
  assert.match(summary, /<li>First failing scenario<\/li>/)
  assert.match(summary, /<li>Second failing scenario<\/li>/)
  assert.match(summary, /<summary>OtherFeature\.feature \(1 failed\)<\/summary>/)
  assert.doesNotMatch(summary, /Passing scenario/)
})

test('escapes test names and omits summaries when there are no failures', () => {
  const summary = formatFailureSummary({
    runs: [{
      spec: { relative: 'Example.feature' },
      tests: [{ state: 'failed', title: ['<script>alert("x")</script>'] }],
    }],
  }, 'Front-end', 'https://ode.example.org/?a=1&b=2')

  assert.match(summary, /&lt;script&gt;alert\(&quot;x&quot;\)&lt;\/script&gt;/)
  assert.match(summary, /\*\*Test target:\*\* https:\/\/ode\.example\.org\/\?a=1&amp;b=2/)

  assert.equal(formatFailureSummary({ runs: [] }, 'CMS', 'https://ode.example.org'), '')
})
