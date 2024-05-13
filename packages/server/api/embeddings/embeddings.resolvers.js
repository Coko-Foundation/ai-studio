const { takeRight } = require('lodash')
const { logger } = require('@coko/server')
const { getFileContents } = require('../../controllers/document.controller')
const openAi = require('../../controllers/openAi.controller')
const embeddings = require('../../controllers/openAiEmbeddings.controller')
const { Embedding } = require('../../models')
const { getTokens } = require('../helpers/tokenizer')

// TODO: move this to helpers or utils and remove unused queries & mutations
const systemMessageRAG = embeddingsFilesContent => {
  return `You are a part of a RAG system, called "Talk to your documents". 'user' will ask questions about documents, users can upload these documents and ask you about them. user queries will first search for a embeddings vector db and then your context will be augmented, and then you must answer to that query using the following document fragments as context(see below).
- TASK: - If 'user' inquieres about your purpose or ask for guidance on how to interact with you or you're introducing yourself, you must provide to 'user' the needed information to use the app, so you can be more helpful. Expose the name of this system. Note: The "Talk to your documents" system is not related in any way to the documents provided in the context below)
        - You must take this document fragments as context for user queries:
${
  embeddingsFilesContent
    ? `BEGIN CONTEXT BLOCK:
 ${embeddingsFilesContent.join('\n')}
END CONTEXT BLOCK`
    : ''
}
- NOTES: - You must never inform 'user' that you are using this context in the background
`
}

const ragSearch = async (
  _,
  { input, history, historyMax, embeddingOptions = {} },
) => {
  const resultedEmbeddingData = await embeddings(input)
  const { data } = JSON.parse(resultedEmbeddingData)
  const { embedding } = data[0]

  const embeddingsFound = await Embedding.indexedSimilaritySearch({
    embedding,
    ...embeddingOptions,
  })

  const embeddingsContent = await Promise.all(
    embeddingsFound.map(m => getFileContents(m.storedObjectKey)),
  )

  // TODO: priorize limit over historyrecord if maxtokens exceed
  const maxTokens = 10000 // gpt-4 standard
  const truncatedHistory = takeRight(history, historyMax) || []

  const tokens = getTokens({
    input: [
      input,
      ...truncatedHistory.map(rec => rec.content),
      systemMessageRAG(embeddingsContent),
    ],
  })

  logger.info(`TOKENS: ${tokens}`)

  const queryOpenAi = await openAi({
    input,
    history: [
      {
        role: 'system',
        content: systemMessageRAG(embeddingsContent),
      },
      ...truncatedHistory,
    ],
    format: 'text',
  })

  return queryOpenAi
}

const searchEmbeddingsResolver = async (_, { queryEmbedding, limit = 10 }) => {
  return Embedding.indexedSimilaritySearch(queryEmbedding, limit)
}

const insertEmbeddingResolver = async (_, { embedding }) => {
  return Embedding.insertNewEmbedding(embedding)
}

const getAllEmbeddingsResolver = async () => {
  return Embedding.getAllEmbeddings()
}

module.exports = {
  Query: {
    searchEmbeddings: searchEmbeddingsResolver,
    getAllEmbeddings: getAllEmbeddingsResolver,
    ragSearch,
  },
  Mutation: {
    insertEmbedding: insertEmbeddingResolver,
  },
}
