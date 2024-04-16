const fs = require('fs')
const path = require('path')
const resolvers = require('./embeddings.resolvers')

module.exports = {
  resolvers,
  typeDefs: fs.readFileSync(
    path.join(__dirname, 'embeddings.graphql'),
    'utf-8',
  ),
}
