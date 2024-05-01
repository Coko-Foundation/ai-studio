/* eslint-disable no-await-in-loop */
const axios = require('axios')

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

module.exports = embeddings
