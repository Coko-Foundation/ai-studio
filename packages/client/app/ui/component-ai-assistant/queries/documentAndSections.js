import { gql } from '@apollo/client'

export const CREATE_DOCUMENT = gql`
  mutation CreateDocument($name: String!, $mimetype: String!) {
    createDocument(name: $name, mimetype: $mimetype) {
      name
      mimetype
    }
  }
`

export const CREATE_SECTION = gql`
  mutation CreateSection($documentId: ID!, $content: String!) {
    createSection(documentId: $documentId, content: $content) {
      id
      documentId
      content
      created
    }
  }
`
export const GET_DOCUMENTS = gql`
  query GetDocuments {
    getDocuments {
      id
      name
      mimetype
    }
  }
`
export const GET_SECTIONS = gql`
  query GetSections {
    getSections {
      id
      documentId
      content
      created
    }
  }
`
