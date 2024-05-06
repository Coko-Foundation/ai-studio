const { useTransaction, logger, fileStorage } = require('@coko/server')
const crypto = require('crypto')
const { Document, Embedding } = require('../models')
const { splitFileContent } = require('./helpers/fileChunks')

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

          const sections = await splitFileContent(file)

          const uploadedChunks = await Promise.all(
            sections.map(section => {
              const hashedFilename = crypto.randomBytes(6).toString('hex')
              const forceObjectKeyValue = `${dirName}/${hashedFilename}.txt`
              return fileStorage.upload(
                section.fragment,
                `${hashedFilename}.txt`,
                {
                  forceObjectKeyValue,
                },
              )
            }),
          )

          logger.info(`Generating Embeddings`)
          await Promise.all(
            sections.map(({ fragment, heading, fragmentIndex }, i) =>
              // fragment will not be used here when 'stream file from s3 to get the content' is solved
              // provisional until i can reproduce the embedding bug again
              embeddings(fragment).then(data =>
                Embedding.insertNewEmbedding({
                  file: fragment,
                  embedding: JSON.parse(data).data[0].embedding,
                  storedObjectKey: uploadedChunks[i][0].key,
                  filename: dirName,
                  section: heading,
                  index: fragmentIndex,
                  trx: tr,
                }),
              ),
            ),
          )
          logger.info(`Embeddings generated successfully`)

          // Use sectionKeys to stream the .txts through s3.getObject() ??
          const sectionsKeys = sections.map((_, i) => uploadedChunks[i][0].key)

          const document = await Document.createDocument(
            dirName,
            extension,
            sectionsKeys,
            tr,
          )

          return document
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

const deleteFolder = async id => {
  try {
    return Document.deleteFolder(id)
  } catch (e) {
    logger.error('folder could not be deleted')
    throw new Error(e)
  }
}

module.exports = {
  createDocument,
  getDocuments,
  deleteFolder,
}
