const { merge } = require('lodash')
const openAi = require('./openAi')

module.exports = {
  typeDefs: openAi.typeDefs,
  resolvers: merge({}, openAi.resolvers),
}
