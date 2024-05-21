/* eslint-disable no-await-in-loop */
const axios = require('axios')
const { logger } = require('@coko/server')
const { callOn } = require('../utilities/utils')
const { getTokens } = require('../api/helpers')

const COMPLETIONS_ENDPOINT = 'https://api.openai.com/v1/chat/completions'
const EMBEDDINGS_ENDPOINT = 'https://api.openai.com/v1/embeddings'
const { OPENAI_API_KEY } = process.env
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

    const messages = [systemMessage(system), ...history, userMessages(input)]

    const ctxWindow = getTokens({
      input: [
        input.text.join('\n'),
        input?.image_src?.join('\n') || '',
        ...history.map(rec => rec.content),
        system,
      ],
      model: 'gpt-4',
    })

    logger.info(`TOKENS: ${ctxWindow}`)

    const payload = {
      model: GPT_MODEL,
      messages,
      response_format: { type: format },
      max_tokens: 4096,
      temperature: 0,
    }

    const response = await axios.post(COMPLETIONS_ENDPOINT, payload, HEADERS)

    logger.info(JSON.stringify(response.data.usage))

    return JSON.stringify(response.data.choices[0])
  } catch (e) {
    console.error('openAi:', e)
    throw new Error(e)
  }
}

const embeddings = async (input, retries = 3, delay = 5000) => {
  try {
    if (!OPENAI_API_KEY) {
      throw new Error('Missing access key')
    }

    let response

    const payload = {
      model: EMBEDDINGS_MODEL,
      input,
    }

    const ctxWindow = getTokens({
      input: [input],
    })

    logger.info(ctxWindow)

    // eslint-disable-next-line no-plusplus
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        response = await axios.post(EMBEDDINGS_ENDPOINT, payload, HEADERS)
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

module.exports = { openAi, embeddings }
