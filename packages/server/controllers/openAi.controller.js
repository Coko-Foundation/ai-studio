const axios = require('axios')

// const logger = require('@coko/server')
const messages = {
  system: msg => ({ role: 'system', content: msg }),
  user: ({ text, image }) => ({
    role: 'user',
    content: { type: 'text', text },
  }),
}

const openAi = async ({ input, history = [], format = 'json_object' }) => {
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
        messages: [
          ...history,
          {
            role: 'user',
            content: [{ type: 'text', text: input }],
          },
        ],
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

module.exports = openAi
