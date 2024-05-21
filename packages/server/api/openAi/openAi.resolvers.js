const { openAi, embeddings } = require('../../controllers/openAi.controller')
const { getFileContents } = require('../../controllers/document.controller')
const { Embedding } = require('../../models')
const { systemMessageRAG } = require('../helpers')

const openAiResolver = async (_, { input, history, format, system }) => {
  return openAi({ input, history, format, system })
}

const ragSearchResolver = async (_, { input, history, embeddingOptions = {} }) => {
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

module.exports = {
  Query: {
    openAi: openAiResolver,
    ragSearch: ragSearchResolver
  },
}
