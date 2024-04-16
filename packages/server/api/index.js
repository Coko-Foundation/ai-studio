const { merge } = require('lodash')
const openAi = require('./openAi')
const settings = require('./settings')

module.exports = {
  typeDefs: [openAi.typeDefs, settings.typeDefs].join(' '),
  resolvers: merge({}, openAi.resolvers, settings.resolvers),
}
