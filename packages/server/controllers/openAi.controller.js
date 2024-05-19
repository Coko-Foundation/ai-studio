const axios = require('axios')
const { callOn } = require('../utilities/utils')
const { logger } = require('@coko/server')
const fakeInput = {
  text: ['hello'],
  image_url: '',
}
const messages = (msgs = {}) => ({
  role: 'user',
  content: Object.entries(msgs).flatMap(([type, input]) =>
    input.map(inp =>
      callOn(type, {
        text: () => ({ type, [type]: inp }),
        image_url: () => ({ type, [type]: { url: inp } }),
        default: () => ({ content: inp }),
      }),
    ),
  ),
})

const openAi = async ({ input, history = [], format = 'json_object' }) => {
  logger.info(messages(input))
  try {
    const CHAT_GPT_URL = 'https://api.openai.com/v1/chat/completions'

    const OPENAI_API_KEY = process.env.OPENAI_API_KEY

    if (!OPENAI_API_KEY) {
      throw new Error('Missing access key')
    }
    const response = await axios.post(
      CHAT_GPT_URL,
      {
        model: 'gpt-4o',
        messages: [...history, messages(input)],
        response_format: { type: format },
        temperature: 0,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
      },
    )

    return JSON.stringify(response.data.choices[0])
  } catch (e) {
    console.error('openAi:', e)
    throw new Error(e)
  }
}

const embeddings = async (input, retries = 3, delay = 5000) => {
  try {
    const CHAT_GPT_URL = 'https://api.openai.com/v1/embeddings'
    const OPENAI_API_KEY = process.env.OPENAI_API_KEY || ''

    if (!OPENAI_API_KEY) {
      throw new Error('Missing access key')
    }

    let response

    // eslint-disable-next-line no-plusplus
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        response = await axios.post(
          CHAT_GPT_URL,
          {
            model: 'text-embedding-ada-002',
            input,
          },
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${OPENAI_API_KEY}`,
            },
          },
        )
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

module.exports = { openAi, messages, embeddings }
