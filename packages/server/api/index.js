const { merge } = require('lodash')
const openAi = require('./openAi')
const settings = require('./settings')

const { resolvers: docResolvers, typeDefs: docTypeDefs } = require('./document')

module.exports = {
  typeDefs: [openAi.typeDefs, settings.typeDefs, docTypeDefs].join(' '),
  resolvers: merge({}, openAi.resolvers, settings.resolvers, docResolvers),
}
