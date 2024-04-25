import { gql } from '@apollo/client'

export const CREATE_DOCUMENT = gql`
  mutation CreateDocument($name: String!, $mimetype: String!, $file: Upload!) {
    createDocument(name: $name, mimetype: $mimetype, file: $file) {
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
      fileUrl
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
