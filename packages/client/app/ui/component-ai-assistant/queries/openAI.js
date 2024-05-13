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

export const RAG_SEARCH_QUERY = gql`
  query RagSearch(
    $input: String!
    $history: [OpenAiMessage]
    $historyMax: Int!
    $embeddingOptions: EmbeddingOptions
  ) {
    ragSearch(
      input: $input
      history: $history
      historyMax: $historyMax
      embeddingOptions: $embeddingOptions
    )
  }
`

export default CALL_OPEN_AI
