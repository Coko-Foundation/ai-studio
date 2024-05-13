import React, { useContext, useEffect } from 'react'
import styled from 'styled-components'
import { useLazyQuery, useMutation } from '@apollo/client'
import PromptsInput from '../component-ai-assistant/PromptsInput'
import { RAG_SEARCH_QUERY } from '../component-ai-assistant/queries/openAI'
import ChatHistory from '../component-ai-assistant/ChatHistory'
import { CssAssistantContext } from '../component-ai-assistant/hooks/CssAssistantContext'
import ChatBubble from '../component-ai-assistant/ChatBubble'
import {
  CREATE_DOCUMENT,
  DELETE_DOCUMENT,
  GET_DOCUMENTS,
  GET_FILES_FROM_DOCUMENT,
} from '../component-ai-assistant/queries/documentAndSections'
import { Files } from './Files'

const Root = styled.div`
  display: flex;
  height: 100%;
  width: 100%;
`

const Container = styled.div`
  background-color: #f5f5f5;
  align-items: center;
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
`

const Header = styled.div`
  background-color: #f5f5f5;
  align-items: center;
  box-shadow: 0 1px 20px 22px #f5f5f5;
  justify-content: center;
  display: flex;
  padding: 20px 10px;
  gap: 10px;
  width: 100%;
  z-index: 9;
`

const Chat = styled(ChatHistory)`
  width: 100%;
  height: fit-content;
  padding-inline: 10%;
`

const StyledPrompInput = styled(PromptsInput)`
  border-radius: 1.5rem;
  border-color: #8b8b8b44;
  box-shadow: 0 0 8px -2px #8b8b8b55;
`

const RagTest = () => {
  const {
    userPrompt,
    setUserPrompt,
    setFeedback,
    selectedCtx,
    setSelectedCtx,
    settings,
  } = useContext(CssAssistantContext)

  // #region GQL hooks --------------------------------------------------------------

  const [ragSearchQuery, { loading }] = useLazyQuery(RAG_SEARCH_QUERY, {
    onCompleted: ({ ragSearch }) => {
      const { message = '' } = JSON.parse(ragSearch)

      setFeedback(message.content)
      selectedCtx.history.push({ role: 'assistant', content: message.content })
      setUserPrompt('')
    },
  })

  const [getDocuments, { data: documents }] = useLazyQuery(GET_DOCUMENTS)

  const [createDocument, { loading: inserting }] = useMutation(
    CREATE_DOCUMENT,
    {
      refetchQueries: [GET_DOCUMENTS],
    },
  )

  const [deleteDocument] = useMutation(DELETE_DOCUMENT, {
    refetchQueries: [GET_DOCUMENTS],
  })

  const [getSlicedChunksFromDocument, { loading: slicedChunksLoading }] =
    useLazyQuery(GET_FILES_FROM_DOCUMENT)

  // #endregion GQL hooks ------------------------------------------------------------

  // #region Handlers ---------------------------------------------------------------

  const handleOpenAiQuery = async () => {
    selectedCtx.history.push({ role: 'user', content: userPrompt })

    await ragSearchQuery({
      variables: {
        input: userPrompt,
        history: selectedCtx.history,
        historyMax: settings.chat.historyMax,
        embeddingOptions: { threshold: 0.9, limit: 20 },
      },
    })
  }
  // #endregion Handlers ---------------------------------------------------------------

  useEffect(() => {
    setSelectedCtx({ history: [] })
    getDocuments()
  }, [])

  return (
    <Root>
      <Container>
        <Header>
          <ChatBubble />
          <StyledPrompInput
            disabled={inserting}
            loading={loading}
            onSend={handleOpenAiQuery}
          />
        </Header>
        <Chat nomessages="Talk to your documents" />
      </Container>
      <div style={{ display: 'flex', height: '100%', zIndex: 15 }}>
        <Files
          chunksLoading={slicedChunksLoading}
          createDocument={createDocument}
          deleteDocument={deleteDocument}
          documents={documents?.getDocuments}
          getChunks={getSlicedChunksFromDocument}
        />
      </div>
    </Root>
  )
}

export default RagTest
