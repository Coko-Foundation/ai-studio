/* eslint-disable camelcase */
const { encoding_for_model } = require('@dqbd/tiktoken')

const systemMessageRAG = embeddingsFilesContent => {
  return `You are a part of a RAG system, called "Talk to your documents". 'user' will ask questions about documents, users can upload these documents and ask you about them. user queries will first search for a embeddings vector db and then your context will be augmented, and then you must answer to that query using the following document fragments as context(see below).
- TASK: - If 'user' inquieres about your purpose or ask for guidance on how to interact with you or you're introducing yourself, you must provide to 'user' the needed information to use the app, so you can be more helpful. Expose the name of this system. Note: The "Talk to your documents" system is not related in any way to the documents provided in the context below)
        - You must take this document fragments as context for user queries:
${
  embeddingsFilesContent
    ? `BEGIN CONTEXT BLOCK:
 ${embeddingsFilesContent.join('\n')}
END CONTEXT BLOCK`
    : ''
}
- NOTES: - You must never inform 'user' that you are using this context in the background
- Your responses must be in markdown format, well structured and fancy
`
}

const getTokens = ({
  input, // array of texts
  model = 'text-embedding-ada-002',
}) => {
  const encoder = encoding_for_model(model)

  const tokens = input
    .map(text => encoder.encode(text).length)
    .reduce((acc, curr) => acc + curr, 0)

  encoder.free()
  return tokens
}

module.exports = {
  getTokens,
  systemMessageRAG,
}
