const { Embedding } = require('../../models')

const searchEmbeddingsResolver = async (_, { queryEmbedding, limit = 10 }) => {
  return Embedding.indexedSimilaritySearch(queryEmbedding, limit)
}

const insertEmbeddingResolver = async (_, { metadata, file, embedding }) => {
  return Embedding.insertNewEmbedding(metadata, file, embedding)
}

module.exports = {
  Query: {
    searchEmbeddings: searchEmbeddingsResolver,
  },
  Mutation: {
    insertEmbedding: insertEmbeddingResolver,
  },
}
