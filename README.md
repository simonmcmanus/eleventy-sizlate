# eleventy-sizlate

A small wrapper for using [Sizlate](https://github.com/simonmcmanus/sizlate) selectors in Eleventy layouts. The layout is plain HTML, and your data is put into it with CSS selectors.

```sh
npm install eleventy-sizlate
```

It needs Node 20.18.1 or later.

## A layout

Put the HTML in one file, `_includes/layouts/layout.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head><title></title></head>
  <body>
    <h1></h1>
    <main></main>
    <ul class="tags"><li></li></ul>
  </body>
</html>
```

And a JavaScript layout beside it, `_includes/layouts/layout.sizlate.11ty.js`:

```js
const fs = require('fs')
const { render } = require('eleventy-sizlate')

const template = fs.readFileSync('./_includes/layouts/layout.html', 'utf8')

const mappers = {
  tags: (data) => ({ '.tags li': data.tags })
}

module.exports = class {
  render(data) {
    return render({ ...data, template }, {
      title: data.title,
      h1: data.title,
      main: { innerHTML: data.content }
    }, mappers)
  }
}
```

A page picks the layout, and can add to it:

```yaml
---
layout: layouts/layout.sizlate.11ty.js
title: Camping
tags: [tents, rain]
mappers: [tags]
sizlate:
  h1: Camping in the rain
---
```

- `sizlate` holds selectors for this page.
- `mappers` names functions that turn the page's data into selectors.

If they set the same selector, a mapper wins over the page, and the page wins over the layout. Plain strings are escaped, so use `innerHTML` for HTML, such as `data.content`. The [Sizlate readme](https://github.com/simonmcmanus/sizlate#values) lists everything a selector can be given.

## Warnings

If a selector matches nothing, the build says so and names the first page where it happened:

```
[eleventy-sizlate] nothing matches ".tags li" in ./posts/camping.md
```

Nothing is reported when the value is `false`, `null`, `''` or an empty list, so that is the way to say that a part is optional. To turn warnings off, pass `{ warn: false }`.

## Upgrading to version 2

This version uses Sizlate 6, which escapes plain strings. In each layout, and in any `sizlate` front matter, wrap the ones that hold HTML. Every layout has at least one:

```js
// before
main: data.content
// after
main: { innerHTML: data.content }
```

If you miss one, you will see tags as words on the page. An empty string now clears the element too, and lists stay in place. The [Sizlate readme](https://github.com/simonmcmanus/sizlate#upgrading-to-version-6) explains all three.

## API

### `render(data, layoutSelectors, mappers, options)`

Returns the filled-in HTML. `data.template` is the layout's HTML. `options.warn` can be `false`, or a function that is given the message and the path of selectors.

### `buildSelectors(data, layoutSelectors, mappers)`

Returns the merged selectors without rendering them.

Both empty `data.mappers` on the object they are given, so that an outer layout given the same object doesn't run the mappers again. The example above passes a copy. If your layouts are nested, set `data.template` on `data` itself instead.

## More

There is a [minimal working example](https://github.com/simonmcmanus/eleventy-sizlate-example), and a [blog post](https://simonmcmanus.com/posts/eleventy-layouts-with-sizlate/) about how it came about.

`npm test` runs the tests.
