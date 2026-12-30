import path from 'node:path'
import sharp from 'sharp'
import { visit } from 'unist-util-visit'

// Reserve the right amount of space before local Markdown images are downloaded.
export function sizeArticleImages() {
  return async (tree) => {
    const root = path.resolve('public')
    const images = []
    visit(tree, 'element', (node) => {
      if (node.tagName === 'img' && node.properties.src?.startsWith('/') && !node.properties.src.startsWith('//')) images.push(node.properties)
    })
    for (const image of images) {
      const file = path.resolve(root, '.' + decodeURIComponent(image.src.split(/[?#]/)[0]))
      if (!file.startsWith(root + path.sep)) throw new Error(`Invalid article image: ${image.src}`)
      const { autoOrient } = await sharp(file).metadata()
      image.width = autoOrient.width
      image.height = autoOrient.height
    }
  }
}
