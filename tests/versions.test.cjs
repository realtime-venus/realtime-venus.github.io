const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {parseHTML} = require('linkedom');

const read = file => fs.readFileSync(path.join(__dirname, '../dist', file), 'utf8');
const home = parseHTML(read('index.html')).document;
const v1 = parseHTML(read('v1.html')).document;

test('Both versions link to each other and identify their own report', () => {
  for (const [page, current, paper] of [[home, './', '2612.45903'], [v1, './v1.html', '2609.13814']]) {
    assert.deepEqual([...page.querySelectorAll('header .versions a')].map(a => a.getAttribute('href')), ['./', './v1.html']);
    assert.equal(page.querySelector('.versions [aria-current="page"]').getAttribute('href'), current);
    assert.ok(page.getElementById('bibtex').textContent.includes(paper));
  }
  assert.equal(home.querySelector('#team-work').outerHTML, v1.querySelector('#team-work').outerHTML);
});

test('Legacy bookmarks resolve to matching V1 elements and preserve the query', () => {
  for (const id of ['overview', 'demos', 'method', 'results', 'citation', 'tab-interruption', 'tab-proactive', 'tab-delegation']) {
    assert.ok(v1.getElementById(id));
    let redirect;
    const location = {hash: '#' + id, search: '?ref=paper', replace(url) {redirect = url;}};
    vm.runInNewContext(read('assets/versions.js'), {document: home, location, window: {addEventListener() {}}});
    assert.equal(redirect, './v1.html?ref=paper#' + id);
  }
});
