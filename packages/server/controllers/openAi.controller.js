/* eslint-disable no-await-in-loop */
const { post, get } = require('axios')
const { logger } = require('@coko/server')
const stream = require('stream')
const { callOn } = require('../utilities/utils')
const { getTokens, systemMessageRAG } = require('../api/helpers')
const { Embedding } = require('../models')
const { getFileContents } = require('./document.controller')

const { OPENAI_API_KEY } = process.env
const COMPLETIONS_ENDPOINT = 'https://api.openai.com/v1/chat/completions'
const EMBEDDINGS_ENDPOINT = 'https://api.openai.com/v1/embeddings'
const IMAGES_ENDPOINT = 'https://api.openai.com/v1/images/generations'
const DALL_E_MODEL = 'dall-e-3'
const EMBEDDINGS_MODEL = 'text-embedding-3-small'
const GPT_MODEL = 'gpt-4o'

const HEADERS = {
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${OPENAI_API_KEY}`,
  },
}

const userMessages = (msgs = {}) => ({
  role: 'user',
  content: Object.entries(msgs).flatMap(([type, inputSrc]) =>
    inputSrc.map(input =>
      callOn(type, {
        text: () => ({ type, [type]: input }),
        image_url: () => ({ type, [type]: { url: input } }),
        default: () => input,
      }),
    ),
  ),
})

const systemMessage = content => ({ role: 'system', content })

const openAi = async ({
  input,
  history = [],
  format = 'json_object',
  system,
}) => {
  try {
    if (!OPENAI_API_KEY) {
      throw new Error('Missing access key')
    }

    const ctxWindow = getTokens({
      input: [
        input.text.join('\n'),
        input?.image_src?.join('\n') || '',
        ...history.map(rec => rec.content),
        system,
      ],
      model: 'gpt-4',
    })

    logger.info(
      `\x1b[33mQuerying AI using: \x1b[32m${GPT_MODEL}, \x1b[33m tokens: ${`\x1b[3${
        ctxWindow < 30000 ? '2' : '1'
      }m`}${ctxWindow} `,
    )

    const messages = [systemMessage(system), ...history, userMessages(input)]

    const payload = {
      model: GPT_MODEL,
      messages,
      response_format: { type: format },
      max_tokens: 4096,
      temperature: 0,
    }

    const response = await post(COMPLETIONS_ENDPOINT, payload, HEADERS)

    return JSON.stringify(response.data.choices[0])
  } catch (e) {
    console.error('openAi:', e)
    throw new Error(e)
  }
}

const generateImages = async ({ input, format = 'b64_json' }) => {
  try {
    logger.info(`\x1b[33mGenerating image using: \x1b[32m${DALL_E_MODEL} `)

    if (!OPENAI_API_KEY) {
      throw new Error('Missing access key')
    }

    const payload = {
      model: DALL_E_MODEL,
      prompt: input,
      n: 1,
      size: '1024x1024',
      // response_format: format, // there's an issue with this
    }

    const response = await post(IMAGES_ENDPOINT, payload, HEADERS)
    return response.data
  } catch (e) {
    console.error('openAi:', e)
    throw new Error(e)
  }
}

const generateEmbeddings = async (input, retries = 3, delay = 5000) => {
  const tokens = getTokens({
    input: [input],
  })

  logger.info(
    `\x1b[33mGenerating embedding using: \x1b[32m${EMBEDDINGS_MODEL}, \x1b[33m tokens: \x1b[32m${tokens}`,
  )

  try {
    if (!OPENAI_API_KEY) {
      throw new Error('Missing access key')
    }

    let response

    const payload = {
      model: EMBEDDINGS_MODEL,
      input,
    }

    // eslint-disable-next-line no-plusplus
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        response = await post(EMBEDDINGS_ENDPOINT, payload, HEADERS)
        break
      } catch (error) {
        if (error.response && error.response.status === 429) {
          await new Promise(resolve => {
            setTimeout(resolve, delay)
          })
        } else if (attempt < retries) {
          await new Promise(resolve => {
            setTimeout(resolve, delay)
          })
        } else {
          throw error
        }
      }
    }

    return JSON.stringify(response.data)
  } catch (e) {
    console.error('openAi:', e)
    throw new Error(e)
  }
}

const getImageStreamFromURL = async url => {
  try {
    const response = await get(url, { responseType: 'arraybuffer' })
    const base64 = Buffer.from(response.data, 'binary').toString('base64')

    const buffer = Buffer.from(base64, 'base64')

    const passThroughStream = new stream.PassThrough()

    passThroughStream.end(buffer)
    return { stream: passThroughStream, base64 }
  } catch (error) {
    logger.error('Error fetching image:', error)
    return ''
  }
}

const ragSearch = async (input, embeddingOptions, history) => {
  logger.info(`\x1b[32mGenerating RAG query`)

  const resultedEmbeddingData = await generateEmbeddings(input.text.join('\n'))
  const { data } = JSON.parse(resultedEmbeddingData)
  const { embedding } = data[0]

  const embeddingsFound = await Embedding.indexedSimilaritySearch({
    embedding,
    ...embeddingOptions,
  })

  const embeddingsContent = await Promise.all(
    embeddingsFound.map(m => getFileContents(m.storedObjectKey)),
  )

  const system = systemMessageRAG(embeddingsContent)

  const queryOpenAi = await openAi({
    input,
    history,
    system,
    format: 'text',
  })

  return queryOpenAi
}

module.exports = {
  openAi,
  generateEmbeddings,
  generateImages,
  ragSearch,
  getImageStreamFromURL,
}
