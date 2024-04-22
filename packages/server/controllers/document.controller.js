const { useTransaction, logger } = require('@coko/server')
const { Document } = require('../models')

const createDocument = async ({ name, mimetype }, options = {}) => {
  try {
    const { trx, ...restOptions } = options

    return useTransaction(
      async tr => {
        logger.info(`creating document`)
        Document.createDocument(name, mimetype)
        return { name, mimetype }
      },
      { trx, passedTrxOnly: true },
    )
  } catch (e) {
    logger.error(`Error creating document: ${e.message}`)
    throw new Error(e)
  }
}

const getDocuments = async () => {
  try {
    logger.info(`getting documents`)
    return Document.getAlldocuments()
  } catch (e) {
    logger.error(`Error creating document: ${e.message}`)
    throw new Error(e)
  }
}

module.exports = {
  createDocument,
  getDocuments,
}
