// convertPdfToDocx.js

const { logger } = require('@coko/server')
const { exec } = require('child_process')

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

module.exports = convertPdfToDocx
