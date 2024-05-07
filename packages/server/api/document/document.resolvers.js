const { logger } = require('@coko/server')

const {
  createDocument,
  getDocuments,
  deleteFolder,
  getFileContents,
} = require('../../controllers/document.controller')

const { Document } = require('../../models')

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

const getFileResolver = async (_, { key }, ctx) => {
  try {
    const object = await getFileContents(key)
    return object
  } catch (error) {
    logger.error('Error getting file')
    throw new Error('Failed to get file')
  }
}

const getFilesFromDocumentResolver = async (_, { id, start, length }, ctx) => {
  try {
    const slicedStoredObjectKeys = await Document.getSlicedSectionsKeysById(
      id,
      start,
      length,
    )

    logger.info(`\x1b[33m ${JSON.stringify(slicedStoredObjectKeys)}`)

    const files = await Promise.all(
      slicedStoredObjectKeys.map(key => getFileContents(key)),
    )

    return files
  } catch (error) {
    logger.error('Error getting files')
    throw new Error('Failed to get files')
  }
}

module.exports = {
  Query: {
    getDocuments: getDocumentsResolver,
    getFile: getFileResolver,
    getFilesFromDocument: getFilesFromDocumentResolver,
  },
  Mutation: {
    createDocument: createDocumentResolver,
    deleteFolder: deleteFolderResolver,
  },
}
