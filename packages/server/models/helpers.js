const fs = require('fs')
const path = require('path')
const { Document, Section } = require('.')

const processMarkdownFile = async file => {
  const content = fs.readFileSync(file.path, 'utf8')
  const sections = content.split(/(?=^#{1,6}\s)/gm)

  const documentName = path.basename(
    file.originalname,
    path.extname(file.originalname),
  )

  const document = await Document.query().insert({ name: documentName })

  await Promise.all(
    sections.map(section =>
      Section.query().insert({
        documentId: document.id,
        content: section,
      }),
    ),
  )

  fs.unlinkSync(file.path)
}

module.exports = {
  markdown: processMarkdownFile,
}
