const {
  createDocument,
  getDocuments,
} = require('../../controllers/document.controller')

const createDocumentResolver = async (_, { name, mimetype, file }, context) => {
  try {
    await createDocument({ name, mimetype, file })
    return { name, mimetype, file }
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
