const embeddings = require('../../controllers/openAiEmbeddings.controller')
const openAi = require('../../controllers/openAi.controller')

const openAiResolver = async (_, { input, history, format }) => {
  return openAi({ input, history, format })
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
