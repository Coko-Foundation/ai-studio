import { gql } from '@apollo/client'

export const CALL_OPEN_AI = gql`
  query OpenAi(
    $input: UserMessage!
    $history: [OpenAiMessage]
    $system: String
    $format: String
  ) {
    openAi(input: $input, history: $history, format: $format, system: $system)
  }
`

export const RAG_SEARCH_QUERY = gql`
  query RagSearch(
    $input: UserMessage!
    $history: [OpenAiMessage]
    $embeddingOptions: EmbeddingOptions
  ) {
    ragSearch(
      input: $input
      history: $history
      embeddingOptions: $embeddingOptions
    )
  }
`
export const CALL_DALL_E = gql`
  query GenerateImages($input: String!, $format: String) {
    generateImages(input: $input, format: $format)
  }
`
export default CALL_OPEN_AI
