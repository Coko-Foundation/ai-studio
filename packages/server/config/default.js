const path = require('path')

const components = require('./components')

module.exports = {
  authsome: { mode: path.join(__dirname, 'authsome.js') },
  pubsweet: {
    components,
  },
  'pubsweet-server': {
    useFileStorage: true,
    graphiql: true,
    host: 'localhost',
    port: 3000,
    secret: 'test',
  },
  teams: {
    global: {
      admin: {
        displayName: 'Admin',
        role: 'admin',
      },
    },
    nonGlobal: [],
  },
}
