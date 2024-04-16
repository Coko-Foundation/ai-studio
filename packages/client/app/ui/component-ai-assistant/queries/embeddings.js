import { gql } from '@apollo/client'

export const SEARCH_EMBEDDINGS = gql`
  query SearchEmbeddings($queryEmbedding: [Float!]!, $limit: Int) {
    searchEmbeddings(queryEmbedding: $queryEmbedding, limit: $limit) {
      id
      created
      metadata
      file
      embedding
    }
  }
`
export const INSERT_EMBEDDING = gql`
  mutation InsertEmbedding(
    $metadata: JSON!
    $file: String!
    $embedding: [Float!]!
  ) {
    insertEmbedding(metadata: $metadata, file: $file, embedding: $embedding) {
      id
      created
      metadata
      file
      embedding
    }
  }
`
