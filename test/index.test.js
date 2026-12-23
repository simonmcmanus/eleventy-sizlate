const { test, mock } = require('node:test')
const assert = require('node:assert/strict')
const { buildSelectors, render } = require('..')

test('fills a whole page and keeps its doctype, head and body', () => {
    const template = '<!DOCTYPE html><html><head><title></title></head><body><main></main></body></html>'
    const out = render({ template }, { title: 'Fish & chips', main: { innerHTML: '<p>Hi</p>' } })
    assert.equal(out, '<!DOCTYPE html><html><head><title>Fish &amp; chips</title></head><body><main><p>Hi</p></main></body></html>')
})

test('mappers win over the page, and the page over the layout', () => {
    const layout = { h1: 'layout', h2: 'layout', h3: 'layout' }
    const data = { sizlate: { h2: 'page', h3: 'page' }, mappers: ['heading'], heading: 'mapper' }
    const selectors = buildSelectors(data, layout, { heading: (data) => ({ h3: data.heading }) })
    assert.deepEqual(selectors, { h1: 'layout', h2: 'page', h3: 'mapper' })
})

test('does not change the selectors of the layout', () => {
    const layout = { h1: 'layout' }
    buildSelectors({ sizlate: { h1: 'page' } }, layout)
    assert.deepEqual(layout, { h1: 'layout' })
})

test('an outer layout does not run the mappers again', () => {
    const heading = mock.fn(() => ({ h1: 'mapper' }))
    const data = { mappers: ['heading'] }
    buildSelectors(data, {}, { heading })
    buildSelectors(data, {}, { heading })
    assert.equal(heading.mock.callCount(), 1)
})

test('accepts the name of one mapper, and names with no mapper', () => {
    assert.deepEqual(buildSelectors({ mappers: 'heading' }, {}, { heading: () => ({ h1: 'mapper' }) }), { h1: 'mapper' })
    assert.deepEqual(buildSelectors({ mappers: ['missing'] }, { h1: 'layout' }), { h1: 'layout' })
})

test('warns once about a selector that matches nothing, naming the first page', (t) => {
    const warn = t.mock.method(console, 'warn', () => {})
    const page = (inputPath) => ({ template: '<p></p>', page: { inputPath } })
    render(page('./one.md'), { '.gone': 'Hi' })
    render(page('./two.md'), { '.gone': 'Hi' })
    assert.deepEqual(warn.mock.calls.map((call) => call.arguments), [['[eleventy-sizlate] nothing matches ".gone" in ./one.md']])
})

test('warnings can be turned off, or sent to a function', (t) => {
    const warn = t.mock.method(console, 'warn', () => {})
    const paths = []
    render({ template: '<p></p>' }, { '.off': 'Hi' }, {}, { warn: false })
    render({ template: '<p></p>' }, { '.sent': 'Hi' }, {}, { warn: (message, path) => paths.push(path) })
    assert.equal(warn.mock.callCount(), 0)
    assert.deepEqual(paths, [['.sent']])
})
