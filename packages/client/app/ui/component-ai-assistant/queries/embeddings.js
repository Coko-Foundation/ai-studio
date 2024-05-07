import { gql } from '@apollo/client'

export const SEARCH_EMBEDDINGS = gql`
  query SearchEmbeddings($queryEmbedding: [Float!]!, $limit: Int) {
    searchEmbeddings(queryEmbedding: $queryEmbedding, limit: $limit) {
      id
      created
      embedding
      storedObjectKey
    }
  }
`

export const GET_ALL_EMBEDDINGS = gql`
  query GetAllEmbeddings {
    getAllEmbeddings {
      id
      created
      embedding
      storedObjectKey
    }
  }
`

export const INSERT_EMBEDDING = gql`
  mutation InsertEmbedding($file: String!, $embedding: [Float!]!) {
    insertEmbedding(file: $file, embedding: $embedding) {
      id
      created
      embedding
      storedObjectKey
    }
  }
`
