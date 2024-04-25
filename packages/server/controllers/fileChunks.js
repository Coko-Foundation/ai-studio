const { logger } = require('@coko/server')
const mammoth = require('mammoth')
const { callOn } = require('../utils')

const splitFileContent = async (file, type) => {
  const { createReadStream, filename } = await file
  const extension = filename.split('.')[1]
  const readStream = createReadStream()
  const chunks = []

  for await (const chunk of readStream) {
    chunks.push(chunk)
  }

  const buffer = Buffer.concat(chunks)

  logger.info(`file: ${filename}`)

  const extensionBasedChunker = {
    md: () => {
      const content = buffer.toString('utf8')
      return content.split(/(?=^#{1,6}\s)/gm)
    },
    docx: async () => {
      const result = await mammoth.extractRawText({ buffer })
      const maxSectionLength = 2000
      logger.info('\x1b[32msplitting docx')

      const content = result.value

      const headingPattern = /^[A-Z].*\n/gm
      let sectionsAfterHeadingSplit = content.split(headingPattern)
      const headingMatch = content.match(headingPattern)

      sectionsAfterHeadingSplit = sectionsAfterHeadingSplit.filter(
        section => section.trim() !== '',
      )

      const splitSectionByMaxLength = (section, maxLength) => {
        const words = section.split(' ')
        const splitSections = []
        let currentSection = ''

        words.forEach(word => {
          if (currentSection.length + word.length + 1 > maxLength) {
            splitSections.push(currentSection.trim())
            currentSection = ''
          }

          currentSection += `${word} `
        })

        if (currentSection.length > 0) {
          splitSections.push(currentSection.trim())
        }

        return splitSections
      }

      const splitSectionsWithHeadings = sectionsAfterHeadingSplit.flatMap(
        (section, i) => {
          const heading = headingMatch ? headingMatch[i].trim() : ''

          const splitSections = splitSectionByMaxLength(
            section,
            maxSectionLength,
          )

          return splitSections.map(
            (fragment, fragmentIndex) =>
              `FILE NAME: "${filename}"\nSECTION: "${heading}"\nFRAGMENT INDEX: ${fragmentIndex}\nCONTENT: ${fragment}`,
          )
        },
      )

      return splitSectionsWithHeadings
    },
  }

  const sections = callOn(extension, extensionBasedChunker)

  return sections
}

module.exports = {
  splitFileContent,
}
