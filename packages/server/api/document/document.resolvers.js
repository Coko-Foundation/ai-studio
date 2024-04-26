const {
  createDocument,
  getDocuments,
} = require('../../controllers/document.controller')

const createDocumentResolver = async (_, { file }, context) => {
  try {
    const document = await createDocument({ file })
    return document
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
