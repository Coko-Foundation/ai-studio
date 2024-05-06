const { logger } = require('@coko/server')

const {
  createDocument,
  getDocuments,
  deleteFolder,
} = require('../../controllers/document.controller')

const createDocumentResolver = async (_, { file }, ctx) => {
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

const deleteFolderResolver = async (_, { id }, context) => {
  try {
    await deleteFolder(id)
    return true
  } catch (error) {
    logger.error('Error deleting folder:', error)
    throw new Error('Failed to delete folder')
  }
}

module.exports = {
  Query: {
    getDocuments: getDocumentsResolver,
  },
  Mutation: {
    createDocument: createDocumentResolver,
    deleteFolder: deleteFolderResolver,
  },
}
