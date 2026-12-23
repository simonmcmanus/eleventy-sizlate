# Changelog

## 2.0.0

- Uses Sizlate 5.1, which needs Node 18 or later. Lists keep their place among the elements around them, where they used to move to the end.
- Warns about selectors that match nothing. Pass `{ warn: false }` to turn this off.
- `mappers` in a page can be a single name, and a layout with no mappers can be used by a page that names some.
