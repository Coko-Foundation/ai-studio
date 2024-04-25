const axios = require('axios')

const embeddings = async input => {
  try {
    const CHAT_GPT_URL = 'https://api.openai.com/v1/embeddings'
    // const CHAT_GPT_URL = config.has('chatGPT.url') && config.get('chatGPT.url')

    const OPENAI_API_KEY = process.env.OPENAI_API_KEY || ''

    if (!OPENAI_API_KEY) {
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
          Authorization: `Bearer ${OPENAI_API_KEY}`,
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
