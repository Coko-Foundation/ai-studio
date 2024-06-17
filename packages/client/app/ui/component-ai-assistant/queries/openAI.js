import { gql } from '@apollo/client'

export const CALL_OPEN_AI = gql`
  query OpenAi(
    $input: UserMessage!
    $history: [OpenAiMessage]
    $system: SystemMessage
    $format: String
    $model: [String]
  ) {
    openAi(
      input: $input
      history: $history
      format: $format
      system: $system
      model: $model
    )
  }
`

export const RAG_SEARCH_QUERY = gql`
  query RagSearch(
    $input: UserMessage!
    $history: [OpenAiMessage]
    $embeddingOptions: EmbeddingOptions
    $system: SystemMessage
    $resultsOnly: Boolean
  ) {
    ragSearch(
      input: $input
      history: $history
      embeddingOptions: $embeddingOptions
      system: $system
      resultsOnly: $resultsOnly
    )
  }
`
export const CALL_DALL_E = gql`
  query GenerateImages($input: String!, $format: String) {
    generateImages(input: $input, format: $format) {
      s3url
      imageKey
    }
  }
`
export const GET_IMAGE_URL = gql`
  query GetImageUrl($imagekey: String!) {
    getImageUrl(imagekey: $imagekey)
  }
`
export const GET_IMAGES_URL = gql`
  query GetGeneratedImages($size: String) {
    getGeneratedImages(size: $size) {
      url
      key
      size
      modified
    }
  }
`

export default CALL_OPEN_AI
