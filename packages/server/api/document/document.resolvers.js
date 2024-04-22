const {
  createDocument,
  getDocuments,
} = require('../../controllers/document.controller')

const createDocumentResolver = async (_, { name, mimetype }, context) => {
  try {
    await createDocument({ name, mimetype })
    return { name, mimetype }
  } catch (error) {
    throw new Error(error)
  }
}

const getDocumentsResolver = async () => {
  try {
    const documents = await getDocuments()
    return documents
  } catch (error) {
    throw new Error(error)
  }
}

module.exports = {
  Query: {
    getDocuments: getDocumentsResolver,
  },
  Mutation: {
    createDocument: createDocumentResolver,
  },
}
