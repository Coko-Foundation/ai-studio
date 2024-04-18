const { merge } = require('lodash')
const openAi = require('./openAi')
const settings = require('./settings')
const embeddings = require('./embeddings')

module.exports = {
  typeDefs: [openAi.typeDefs, settings.typeDefs, embeddings.typeDefs].join(' '),
  resolvers: merge(
    {},
    openAi.resolvers,
    settings.resolvers,
    embeddings.resolvers,
  ),
}
