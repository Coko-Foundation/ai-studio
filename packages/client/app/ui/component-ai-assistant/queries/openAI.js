import { gql } from '@apollo/client'

export const CALL_OPEN_AI = gql`
  query OpenAi($input: String!, $history: [OpenAiMessage!], $format: String) {
    openAi(input: $input, history: $history, format: $format)
  }
`

export const CALL_EMBEDDINGS = gql`
  query Embeddings($input: String!) {
    embeddings(input: $input)
  }
`

export default CALL_OPEN_AI
