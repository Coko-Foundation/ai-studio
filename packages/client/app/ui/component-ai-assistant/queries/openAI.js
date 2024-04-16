import { gql } from '@apollo/client'

export const CALL_OPEN_AI = gql`
  query OpenAi($input: String!, $history: [OpenAiMessage!]) {
    openAi(input: $input, history: $history)
  }
`

export const CALL_EMBEDDINGS = gql`
  query Embeddings($input: String!) {
    embeddings(input: $input)
  }
`

export default CALL_OPEN_AI
