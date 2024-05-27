const crypto = require('crypto')
const { logger, fileStorage } = require('@coko/server')
const config = require('config')

const {
  openAi,
  embeddings,
  generateImages,
  getImageStreamFromURL,
} = require('../../controllers/openAi.controller')

const { getFileContents } = require('../../controllers/document.controller')
const { Embedding } = require('../../models')
const { systemMessageRAG } = require('../helpers')

const openAiResolver = async (_, { input, history, format, system }) => {
  return openAi({ input, history, format, system })
}

const ragSearchResolver = async (
  _,
  { input, history, embeddingOptions = {} },
) => {
  const resultedEmbeddingData = await embeddings(input.text.join('\n'))
  const { data } = JSON.parse(resultedEmbeddingData)
  const { embedding } = data[0]

  const embeddingsFound = await Embedding.indexedSimilaritySearch({
    embedding,
    ...embeddingOptions,
  })

  const embeddingsContent = await Promise.all(
    embeddingsFound.map(m => getFileContents(m.storedObjectKey)),
  )

  const system = systemMessageRAG(embeddingsContent)

  const queryOpenAi = await openAi({
    input,
    history,
    system,
    format: 'text',
  })

  return queryOpenAi
}

const generateImagesResolver = async (_, { input, format }) => {
  const fsConfig = config.get('fileStorage')
  const { host, port, bucket, protocol } = fsConfig

  const images = await generateImages({ input, format })
  const { url } = images.data[0]
  const { stream } = await getImageStreamFromURL(url)

  const hashedFilename = crypto.randomBytes(6).toString('hex')

  const uploadedImage = await fileStorage.upload(
    stream,
    `${hashedFilename}.png`,
  )

  const uploadedImageKey = uploadedImage[0].key
  // Provisional until getSignedUrl (fileStorage.getURL) problem is solved
  const s3Url = `${protocol}://${host}:${port}/${bucket}/${uploadedImageKey}`
  logger.info(s3Url)
  return s3Url
}

module.exports = {
  Query: {
    openAi: openAiResolver,
    generateImages: generateImagesResolver,
    ragSearch: ragSearchResolver,
  },
}
