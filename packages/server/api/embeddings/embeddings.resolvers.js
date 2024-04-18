const { Embedding } = require('../../models')

const searchEmbeddingsResolver = async (_, { queryEmbedding, limit = 10 }) => {
  return Embedding.indexedSimilaritySearch(queryEmbedding, limit)
}

const insertEmbeddingResolver = async (_, { file, embedding }) => {
  return Embedding.insertNewEmbedding(file, embedding)
}

const getAllEmbeddingsResolver = async () => {
  return Embedding.getAllEmbeddings()
}

module.exports = {
  Query: {
    searchEmbeddings: searchEmbeddingsResolver,
    getAllEmbeddings: getAllEmbeddingsResolver,
  },
  Mutation: {
    insertEmbedding: insertEmbeddingResolver,
  },
}
