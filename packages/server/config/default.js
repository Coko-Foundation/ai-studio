const path = require('path')

const components = require('./components')
const defaultSettings = require('../models/defaults/settings')

module.exports = {
  authsome: { mode: path.join(__dirname, 'authsome.js') },
  pubsweet: {
    components,
  },
  'pubsweet-server': {
    graphql: true,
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
