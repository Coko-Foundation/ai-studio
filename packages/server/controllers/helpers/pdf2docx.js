const { callMicroservice } = require('@coko/server')
const { logger } = require('@coko/server')
const { exec } = require('child_process')
const fs = require('fs')

const microservicesConfig = {
  pdf2htmlex: {
    serviceName: 'pdf2htmlex',
    endpoint: '/convert',
  },
}

async function convertPdfToDocx(pdfPath, docxPath) {
  const command = `python ./pdf2docx.py "${pdfPath}" "${docxPath}"`

  exec(command, (error, stdout, stderr) => {
    if (error) {
      logger.error(`exec error: ${error}`)
      return
    }

    logger.info(`stdout: ${stdout}`)
    logger.error(`stderr: ${stderr}`)
  })
}

async function convertPdfToHtml(pdfPath, outputPath) {
  const pdfData = fs.readFileSync(pdfPath)

  const callParameters = {
    method: 'post',
    url: '/convert',
    data: pdfData,
    headers: {
      'Content-Type': 'application/pdf',
    },
  }

  try {
    const response = await callMicroservice(
      microservicesConfig.pdf2htmlex.serviceName,
      callParameters,
    )

    fs.writeFileSync(outputPath, response.data)
    logger.info('PDF successfully converted to HTML.')
  } catch (error) {
    logger.error(`Error during conversion: ${error.message}`)
  }
}

module.exports = convertPdfToDocx
