const { merge } = require('lodash')
const openAi = require('./openAi')
const settings = require('./settings')
const embeddings = require('./embeddings')

const { resolvers: docResolvers, typeDefs: docTypeDefs } = require('./document')

module.exports = {
  typeDefs: [
    openAi.typeDefs,
    settings.typeDefs,
    embeddings.typeDefs,
    docTypeDefs,
  ].join(' '),
  resolvers: merge(
    {},
    openAi.resolvers,
    settings.resolvers,
    embeddings.resolvers,
    docResolvers,
  ),
}
