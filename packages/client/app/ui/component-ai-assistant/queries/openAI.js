import { gql } from '@apollo/client'

export const CALL_OPEN_AI = gql`
  query OpenAi(
    $input: UserMessage!
    $history: [OpenAiMessage!]
    $format: String
  ) {
    openAi(input: $input, history: $history, format: $format)
  }
`

export const RAG_SEARCH_QUERY = gql`
  query RagSearch(
    $input: UserMessage!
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
