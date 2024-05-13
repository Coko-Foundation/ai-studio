/* eslint-disable camelcase */
const { encoding_for_model } = require('@dqbd/tiktoken')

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
}
