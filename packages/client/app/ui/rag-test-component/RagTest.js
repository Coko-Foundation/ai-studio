import React, { useContext, useEffect } from 'react'
import styled from 'styled-components'
import { useLazyQuery, useMutation } from '@apollo/client'
import { takeRight } from 'lodash'
import PromptsInput from '../component-ai-assistant/PromptsInput'
import {
  CALL_OPEN_AI,
  CALL_EMBEDDINGS,
} from '../component-ai-assistant/queries/openAI'
import { SEARCH_EMBEDDINGS } from '../component-ai-assistant/queries/embeddings'
import ChatHistory from '../component-ai-assistant/ChatHistory'
import { CssAssistantContext } from '../component-ai-assistant/hooks/CssAssistantContext'
import ChatBubble from '../component-ai-assistant/ChatBubble'
import {
  CREATE_DOCUMENT,
  DELETE_DOCUMENT,
  GET_DOCUMENTS,
  GET_FILE,
  GET_FILES_FROM_DOCUMENT,
} from '../component-ai-assistant/queries/documentAndSections'
import { Files } from './Files'

const systemMessageRAG = (data, embeddingsFilesContent) => {
  return `You are a part of a RAG system, called "Talk to your documents". 'user' will ask questions about documents, users can upload these documents and ask you about them. user queries will first search for a embeddings vector db and then your context will be augmented, and then you must answer to that query using the following document fragments as context(see below).
- TASK: - If 'user' inquieres about your purpose or ask for guidance on how to interact with you or you're introducing yourself, you must provide to 'user' the needed information to use the app, so you can be more helpful. Expose the name of this system. Note: The "Talk to your documents" system is not related in any way to the documents provided in the context below)
        - You must take this document fragments as context for user queries:
${
  data?.searchEmbeddings
    ? `BEGIN CONTEXT BLOCK:
 ${embeddingsFilesContent.join('\n')}
END CONTEXT BLOCK`
    : ''
}
- NOTES: - You must never inform 'user' that you are using this context "under the hood"
`
}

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

  // #region OpenAI -------------------------------------
  const [callOpenAi, { loading }] = useLazyQuery(CALL_OPEN_AI, {
    onCompleted: ({ openAi }) => {
      const { message = '' } = JSON.parse(openAi)

      setFeedback(message.content)
      selectedCtx.history.push({ role: 'assistant', content: message.content })
      setUserPrompt('')
    },
  })

  const [searchEmbeddings, { loading: searching }] =
    useLazyQuery(SEARCH_EMBEDDINGS)

  const [createEmbedding] = useLazyQuery(CALL_EMBEDDINGS)
  // #endregion OpenAI ----------------------------------

  // #region Documents and Embeddings -------------------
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

  const [getChunkContent] = useLazyQuery(GET_FILE)
  // #endregion Documents and Embeddings ------------------

  // #endregion GQL hooks ------------------------------------------------------------

  // #region Handlers ---------------------------------------------------------------

  const handleRagSearch = async e => {
    e.preventDefault()
    if (loading || inserting || searching || userPrompt.length < 1) return

    try {
      const {
        data: { embeddings },
      } = await createEmbedding({ variables: { input: userPrompt } })

      if (!embeddings) {
        throw new Error('Embeddings are undefined')
      }

      const { embedding } = JSON.parse(embeddings).data[0]

      const searchResult = await searchEmbeddings({
        variables: {
          queryEmbedding: embedding,
          limit: 5,
        },
      })

      handleSearchResult(searchResult)
    } catch (error) {
      console.error('An error occurred:', error)
    }
  }

  const handleSearchResult = async ({ data }) => {
    selectedCtx.history.push({ role: 'user', content: userPrompt })

    const fileContent = await Promise.all(
      data.searchEmbeddings.map(em =>
        getChunkContent({ variables: { key: em.storedObjectKey } }),
      ),
    )

    const embeddingsFilesContent = fileContent.map(da => da.data.getFile)

    await callOpenAi({
      variables: {
        input: userPrompt,
        history: [
          {
            role: 'system',
            content: systemMessageRAG(data, embeddingsFilesContent),
          },
          ...(takeRight(selectedCtx.history, settings.chat.historyMax) || []),
        ],
        format: 'text',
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
            loading={loading || inserting || searching}
            onSend={handleRagSearch}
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
