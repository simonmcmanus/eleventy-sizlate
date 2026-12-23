# Changelog

## 2.0.0

See [Upgrading to version 2](README.md#upgrading-to-version-2) for how to update your layouts.

- Uses Sizlate 6, which needs Node 20.18.1 or later. It escapes plain strings, so HTML such as `data.content` needs `{ innerHTML: data.content }`, and an empty string clears the element. Lists keep their place among the elements around them, where they used to move to the end.
- Warns about selectors that match nothing. Pass `{ warn: false }` to turn this off.
- `mappers` in a page can be a single name, and a layout with no mappers can be used by a page that names some.
