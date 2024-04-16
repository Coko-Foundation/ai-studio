import { gql } from '@apollo/client'

export const GET_SETTINGS = gql`
  query GetSettings {
    getSettings {
      gui {
        showChatBubble
        advancedTools
      }
      editor {
        contentEditable
        enablePaste
        selectionColor {
          bg
          border
        }
      }
      snippetsManager {
        enableSnippets
        showCssByDefault
        createNewSnippetVersions
        markNewSnippet
        snippets {
          elementType
          description
          classBody
        }
      }
      chat {
        historyMax
      }
    }
  }
`

export const UPDATE_SETTINGS = gql`
  mutation UpdateSettings($settings: SettingsInput!) {
    updateSettings(settings: $settings) {
      gui {
        showChatBubble
        advancedTools
      }
      editor {
        contentEditable
        enablePaste
        selectionColor {
          bg
          border
        }
      }
      snippetsManager {
        enableSnippets
        showCssByDefault
        createNewSnippetVersions
        markNewSnippet
        snippets {
          className
          elementType
          description
          classBody
        }
      }
      chat {
        historyMax
      }
    }
  }
`
