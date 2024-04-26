const embeddings = require('../../controllers/openAiEmbeddings.controller')
const openAi = require('../../controllers/openAi.controller')

const openAiResolver = async (_, { input, history }) => {
  return openAi(input, history)
}

const embeddingsResolver = async (_, { input, history }) => {
  return embeddings(input, history)
}

module.exports = {
  Query: {
    openAi: openAiResolver,
    embeddings: embeddingsResolver,
  },
}
