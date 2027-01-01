const sizlate = require('sizlate')

/**
 * Merges the layout's selectors with those in the data object's sizlate property,
 * then with those returned by the mappers the data object names. The last one wins.
 * @param {object} data eg: { sizlate: { h2: 'heading' }, mappers: ['tags'], tags: ['cheese', 'bacon'] }
 * @param {object} [layoutSelectors] eg: { h1: 'main heading' }
 * @param {object} [mappers] functions by name, eg: { tags: (data) => ({ '.tag': data.tags }) }
 */
const buildSelectors = (data, layoutSelectors, mappers = {}) => {
    const named = [].concat(data.mappers || [])
    const mapped = named.filter((name) => mappers[name]).map((name) => mappers[name](data))

    // An outer layout is given the same data, and must not run these again.
    data.mappers = []

    return Object.assign({}, layoutSelectors, data.sizlate, ...mapped)
}

const warned = new Set()

// Many pages share a layout, so each selector is only reported for the first page it is missing from.
const warnOnce = (data) => (message, path) => {
    const key = path.join(' > ')
    if (warned.has(key)) return
    warned.add(key)
    const page = data.page && data.page.inputPath
    console.warn(`[eleventy-sizlate] nothing matches "${key}"${page ? ` in ${page}` : ''}`)
}

/**
 * @param {object} data must have a template property, holding the layout's html
 * @param {object} [layoutSelectors]
 * @param {object} [mappers]
 * @param {object} [options] { warn: false } silences warnings about selectors that match nothing,
 *                           and a function is called with (message, path) instead of the console
 */
const render = (data, layoutSelectors, mappers, options = {}) => {
    const { warn = true } = options
    const selectors = buildSelectors(data, layoutSelectors, mappers)
    return sizlate.render(data.template, selectors, { warn: warn === true ? warnOnce(data) : warn })
}

module.exports = { buildSelectors, render }
