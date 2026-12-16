// Run with node scripts/check-writing.mjs after astro build.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = file => readFileSync('dist/' + file, 'utf8');
const audit = JSON.parse(read('images/opendeaf/training.json'));
const sum = values => values.reduce((a, b) => a + b, 0);
for (const pool of audit.pools) {
  assert.equal(sum(Object.values(pool.train_by_source)), pool.train);
  assert.equal(pool.train + pool.validation + pool.test, pool.total);
}
for (const [platform, totals] of Object.entries(audit.totals)) {
  const runs = audit.runs.filter(r => r.platform === platform);
  assert.equal(sum(runs.map(r => r.usd_cents)), totals.usd_cents);
  assert.equal(sum(runs.map(r => Math.round(r.seconds * 1000))), Math.round(totals.seconds * 1000));
}
for (const r of audit.runs) {
  if (r.start) assert.equal(Date.parse(r.end) - Date.parse(r.start), r.seconds * 1000);
  if (r.hourly_usd_cents) {
    assert.equal(Math.round(r.seconds * r.hourly_usd_cents / 3600), r.training_window_estimate_usd_cents);
  }
}

// Ignore the small-screen repetition of the batch size and source count.
function cells(table) {
  return [...table.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].slice(1).map(([, row]) =>
    [...row.replaceAll(/<small>.*?<\/small>/g, '').matchAll(/<t[hd][^>]*>(.*?)<\/t[hd]>/g)]
      .map(([, value]) => value.replaceAll(',', ''))
  );
}
function checkTables(html) {
  const rows = cells(html.split('class="od-scroll od-runs"')[1].split('</table>')[0]);
  assert.equal(rows.length, audit.runs.length);
  rows.forEach(([name, sources, train, steps, time, cost], i) => {
    const run = audit.runs[i];
    const pool = audit.pools.find(p => p.pool === run.pool);
    assert.equal(name.split(' ')[0], run.stage);
    assert.equal(Number(sources), Object.keys(pool.train_by_source).length);
    assert.equal(Number(train), pool.train);
    assert.deepEqual(steps.split('<br>').map(t => t.split(' × ').map(Number)), [].concat(run.steps).map((n, j) => [n, [].concat(run.batch)[j]]));
    assert.equal(time.split(':').reduce((seconds, part) => seconds * 60 + Number(part), 0), Math.round(run.seconds));
    assert.equal(cost, (run.usd_cents / 100).toFixed(2));
  });
  const data = cells(html.split('class="od-scroll od-pools"')[1].split('</table>')[0]);
  assert.deepEqual(data.slice(0, -4).map(row => row[0]), audit.source_labels);
  for (const [i, [label, ...counts]] of data.entries()) {
    const split = ['train', 'validation', 'test', 'total'][i - audit.source_labels.length];
    assert.deepEqual(counts.map(n => n === '—' ? 0 : Number(n)), audit.pools.map(p => split ? p[split] : p.train_by_source[label] ?? 0));
  }
}

let posts = 0;
for (const file of readdirSync('dist/writing', { recursive: true })) {
  if (!file.endsWith('index.html') || file === 'index.html') continue;
  const html = read('writing/' + file);
  if (!html.includes('article-wrap')) continue;
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, file);
  const toc = [...html.matchAll(/href="#([^"]+)" data-toc-link="([^"]+)"/g)].map(([, href, id]) => {
    assert.equal(decodeURIComponent(href), id);
    assert(ids.includes(id), file + ' missing #' + id);
    return id;
  });
  const expected = [...html.matchAll(/<(?:h[23]|details class="od-notes") id="([^"]+)"/g)].map(m => m[1]);
  if (ids.includes('ledger')) {
    assert.equal(expected[0], 'model-title');
    expected.splice(0, 1, 'demos', 'stack');
    checkTables(html);
  }
  assert.deepEqual(toc, expected, file);
  console.log(file, toc.length, 'links verified');
  posts++;
}
assert(posts > 0);
