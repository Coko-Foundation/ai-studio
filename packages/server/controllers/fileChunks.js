const { logger } = require('@coko/server')
const mammoth = require('mammoth')
const pdfParse = require('pdf-parse')

const splitFileContent = async file => {
  const { createReadStream, filename } = await file
  const extension = filename.split('.')[1]
  const readStream = createReadStream()
  const chunks = []
  const maxSectionLength = 2000

  return new Promise((resolve, reject) => {
    readStream.on('data', chunk => {
      chunks.push(chunk)
    })

    readStream.on('end', async () => {
      const buffer = Buffer.concat(chunks)
      logger.info(`file: ${filename}`)

      const processors = {
        md: async () => {
          const content = buffer.toString('utf8')
          const headingPattern = /(?=^#{1,6}\s)/gm
          return generateChunks(
            content,
            headingPattern,
            maxSectionLength,
            filename,
          )
        },
        docx: async () => {
          const result = await mammoth.extractRawText({ buffer })
          const content = result.value
          const headingPattern = /^[A-Z].*\n/gm
          return generateChunks(
            content,
            headingPattern,
            maxSectionLength,
            filename,
          )
        },
        pdf: async () => {
          const data = await pdfParse(buffer)
          const content = data.text
          const headingPattern = /^[A-Z].*\n/gm
          return generateChunks(
            content,
            headingPattern,
            maxSectionLength,
            filename,
          )
        },
      }

      const sections = await processors[extension]()
      resolve(sections)
    })

    readStream.on('error', error => {
      reject(error)
    })
  })
}

module.exports = {
  splitFileContent,
}

function generateChunks(content, headingPattern, maxSectionLength, filename) {
  logger.info(`\x1b[32mProcessing ${filename}`)

  const splittedByHeadings = content
    .split(headingPattern)
    .filter(section => section.trim() !== '')

  const headingMatch = content.match(headingPattern)

  const splitByMaxLength = (section, maxLength) => {
    const senetences = section.split('.')
    const splitSections = []
    let currentSection = ''

    senetences.forEach(sentence => {
      if (currentSection.length + sentence.length + 1 > maxLength) {
        splitSections.push(currentSection.trim())
        currentSection = ''
      }

      currentSection += `${sentence}. `
    })

    if (currentSection.length > 0) {
      splitSections.push(currentSection.trim())
    }

    return splitSections
  }

  const fragmentWithHeading = splittedByHeadings.flatMap((section, i) => {
    const heading = headingMatch[i]?.trim() || section.split('\n')[0]

    const splitSections = splitByMaxLength(section, maxSectionLength)

    return splitSections.map((fragment, fragmentIndex) => ({
      fragment: `FILE NAME: "${filename}"\nSECTION: "${heading}"\nFRAGMENT INDEX: ${fragmentIndex}\nCONTENT: ${fragment}`,
      fragmentIndex,
      heading,
    }))
  })

  return fragmentWithHeading
}
