const { useTransaction, logger, fileStorage } = require('@coko/server')
const crypto = require('crypto')
const { Document, Embedding } = require('../models')
const { splitFileContent } = require('./fileChunks')

const embeddings = require('./openAiEmbeddings.controller')

const createDocument = async ({ file }, options = {}) => {
  try {
    const { trx } = options

    return useTransaction(
      async tr => {
        logger.info(`creating document ${JSON.stringify(file)}`)

        try {
          const { filename } = await file
          const [dirName, extension] = filename.split('.')
          const hashedFilename = crypto.randomBytes(6).toString('hex')
          const forceObjectKeyValue = `${dirName}/${hashedFilename}.${extension}`

          const sections = await splitFileContent(file)

          const uploadedChunks = await Promise.all(
            sections.map(section =>
              fileStorage.upload(section, filename, {
                forceObjectKeyValue,
              }),
            ),
          )

          logger.info(
            `\x1b[33mUploaded Chunks${JSON.stringify(uploadedChunks).replaceAll(
              '},',
              '}\n\x1b[32',
            )}`,
          )

          await Promise.all(
            sections.map((section, i) =>
              embeddings(section).then(data =>
                Embedding.insertNewEmbedding(
                  section,
                  JSON.parse(data).data[0].embedding,
                  uploadedChunks[i][0].key,
                ),
              ),
            ),
          )
          return Document.createDocument(dirName, extension, 'nourl')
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
