const { useTransaction, logger, fileStorage } = require('@coko/server')
const { Document, Embedding } = require('../models')
const { splitFileContent } = require('./fileChunks')
const embeddings = require('./embeddings.controller')

const createDocument = async ({ name, mimetype, file }, options = {}) => {
  try {
    const { trx } = options

    return useTransaction(
      async tr => {
        logger.info(`creating document ${JSON.stringify(file)}`)

        try {
          const { createReadStream, filename } = await file
          const stream = createReadStream()
          logger.info(`\x1b[32m${mimetype}`)
          const type = mimetype.split('/')[1]
          const storedObjects = await fileStorage.upload(stream, filename)
          const fileUrl = await fileStorage.getURL(storedObjects[0].key)
          const sections = await splitFileContent(file, type)
          await Promise.all(
            sections.map(section =>
              embeddings(section).then(data =>
                Embedding.insertNewEmbedding(
                  section,
                  JSON.parse(data).data[0].embedding,
                ),
              ),
            ),
          )
          Document.createDocument(name, type, fileUrl)
        } catch (error) {
          logger.error(error)
          throw error
        }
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
    logger.info(`Get documents`)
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
