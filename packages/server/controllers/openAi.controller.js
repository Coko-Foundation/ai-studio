const axios = require('axios')

// const logger = require('@coko/server')

const openAi = async (input, history = []) => {
  try {
    const CHAT_GPT_URL = 'https://api.openai.com/v1/chat/completions'
    // const CHAT_GPT_URL = config.has('chatGPT.url') && config.get('chatGPT.url')

    const CHAT_GPT_KEY = process.env.CHAT_GPT_KEY || ''

    if (!CHAT_GPT_KEY) {
      throw new Error('Missing access key')
    }

    const response = await axios.post(
      CHAT_GPT_URL,
      {
        // model: 'gpt-3.5-turbo',
        model: 'gpt-4-1106-preview',
        messages: [
          ...history,
          {
            role: 'user',
            content: input,
          },
        ],
        // response_format: { type: 'json_object' },
        temperature: 0,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${CHAT_GPT_KEY}`,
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
