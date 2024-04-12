const axios = require('axios')

const embeddings = async input => {
  try {
    const CHAT_GPT_URL = 'https://api.openai.com/v1/embeddings'
    // const CHAT_GPT_URL = config.has('chatGPT.url') && config.get('chatGPT.url')

    const CHAT_GPT_KEY = process.env.CHAT_GPT_KEY || ''

    if (!CHAT_GPT_KEY) {
      throw new Error('Missing access key')
    }

    const response = await axios.post(
      CHAT_GPT_URL,
      {
        model: 'text-embedding-ada-002',
        input,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${CHAT_GPT_KEY}`,
        },
      },
    )

    return JSON.stringify(response.data)
  } catch (e) {
    console.error('openAi:', e)
    throw new Error(e)
  }
}

module.exports = embeddings
