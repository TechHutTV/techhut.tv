// Page identity excludes campaign parameters, filters and in-page anchors.
export function publicPath(asPath) {
  return asPath.split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/'
}
