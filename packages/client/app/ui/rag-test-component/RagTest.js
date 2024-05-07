/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/no-unknown-property */
/* eslint-disable no-console */
import React, { useContext, useEffect, useRef, useState } from 'react'
import styled from 'styled-components'
import { useLazyQuery, useMutation } from '@apollo/client'
import { takeRight /* truncate */ } from 'lodash'
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  PlusCircleFilled,
} from '@ant-design/icons'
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
import mdIcon from '../../../static/md.svg'
import pdfIcon from '../../../static/pdf.svg'
import docxIcon from '../../../static/docx.svg'
import Each from '../component-ai-assistant/utils/Each'
import { DeleteIcon } from '../component-ai-assistant/utils'

// TODO: decompose & refactor this mess

const fileIcons = {
  md: mdIcon,
  docx: docxIcon,
  pdf: pdfIcon,
}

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

const ChunkRepresentation = styled.div`
  background-color: #fff;
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12px;
  border-radius: 5px;
  border: 1px solid #0002;
  box-shadow: 0 0 5px #0002;
  padding: 15px;
  margin: 5px;
  width: 320px;
  > span {
    display: flex;
    gap: 5px;

    strong {
      color: var(--color-blue);
    }

    > p {
      white-space: pre-line;
      word-break: break-word;
      margin: 0;
    }
  }
`

const DocumentRepresentation = styled.div`
  align-items: center;
  background-color: #fff;
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
  gap: 10px;
  height: fit-content;
  position: relative;
  border-radius: 10px;
  border: 1px solid ${p => (p.$selected ? '#058' : '#0002')};
  box-shadow: 0 0 5px #0002;
  padding: 10px;
  margin: 5px;
  width: 150px;
  word-break: break-all;
  button {
    position: absolute;
    right: 0;
    > svg {
      width: 20px;
    }
  }
  > img {
    width: 50px;
  }
  > span {
    display: flex;
    flex-direction: column;
    gap: 5px;

    > p {
      color: var(--color-blue);
      margin: 0;
    }
  }
`

const FileManager = styled.div`
  display: flex;
  z-index: 15;
  border-right: 1px solid #0233;
  background: #fafafa;
  flex-direction: column;
  height: 100%;
  align-items: center;
  position: relative;
  overflow-y: scroll;
  min-width: 360px;
  max-width: 360px;
  > :first-child {
    position: fixed;
    align-items: center;
    border-bottom: 1px solid var(--color-blue-alpha);
    background-color: #023;
    padding: 3px;
    width: 364px;
    > span {
      padding: 0.2rem 0.5rem;
      width: 100%;

      > button {
        background: none;
        border: none;
        outline: none;
        border-bottom: 3px solid;
        color: #fff;
        cursor: pointer;
      }
    }
  }

  label {
    color: #fff;
    cursor: pointer;
  }
`

const FilePicker = styled.label`
  padding: 0.2rem;
  svg {
    width: 1.5em;
    height: 1.5em;
  }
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

  const [showChunks, setShowChunks] = useState(false)
  const [selectedDocument, setSelectedDocument] = useState(null)
  const fileInputRef = useRef(null)

  // #region GQL hooks --------------------------------------------------------------
  const [callOpenAi, { loading }] = useLazyQuery(CALL_OPEN_AI, {
    onCompleted: ({ openAi }) => {
      const { message = '' } = JSON.parse(openAi)

      setFeedback(message.content)
      selectedCtx.history.push({ role: 'assistant', content: message.content })
      setUserPrompt('')
    },
  })

  const [getFile] = useLazyQuery(GET_FILE)

  const [searchEmbeddings, { loading: searching }] =
    useLazyQuery(SEARCH_EMBEDDINGS)

  const [createEmbedding] = useLazyQuery(CALL_EMBEDDINGS, {
    onCompleted: ({ embeddings }) => console.log(JSON.parse(embeddings)),
  })

  const [createDocument, { loading: inserting }] = useMutation(
    CREATE_DOCUMENT,
    {
      refetchQueries: [GET_DOCUMENTS],
    },
  )

  const [getDocuments, { data: documents }] = useLazyQuery(GET_DOCUMENTS, {
    onCompleted: console.log,
  })

  const [
    getFileContent,
    { data: filesRepresentation, loading: fileChunksLoading },
  ] = useLazyQuery(GET_FILES_FROM_DOCUMENT, {
    onCompleted: console.log,
  })

  const [deleteDocument] = useMutation(DELETE_DOCUMENT, {
    refetchQueries: [GET_DOCUMENTS],
  })
  // #endregion GQL hooks -----------------------------------------------------------

  // #region Handlers ---------------------------------------------------------------
  const handleFileChange = async e => {
    const file = e.target.files[0]

    if (file) {
      await createDocument({
        variables: {
          file,
        },
      })
        .then(() => getDocuments())
        .finally(() => {
          fileInputRef.current.value = null
        })
    }
  }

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
        getFile({ variables: { key: em.storedObjectKey } }),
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

  const chunksOrDocs = () =>
    showChunks && filesRepresentation?.getFilesFromDocument?.length > 0 ? (
      <Each
        condition={
          !fileChunksLoading &&
          filesRepresentation?.getFilesFromDocument?.length > 0
        }
        fallback={
          <p style={{ color: '#777', textAlign: 'center' }}>
            There is no sections added to the knowledge base
          </p>
        }
        of={[...filesRepresentation.getFilesFromDocument]}
        render={files => (
          <ChunkRepresentation>
            <span>
              <p>{files}</p>
            </span>
          </ChunkRepresentation>
        )}
      />
    ) : (
      <Each
        condition={documents?.getDocuments?.length > 0}
        fallback={
          <p style={{ color: '#777', textAlign: 'center' }}>
            There is no document added to the knowledge base
          </p>
        }
        of={documents?.getDocuments}
        render={({ id, extension, name, sectionsKeys }) => (
          <DocumentRepresentation
            $selected={selectedDocument?.id === id}
            data-doc
            onClick={() => {
              setSelectedDocument({
                id,
                sectionsPage: 0,
                keysLng: sectionsKeys?.length,
              })
            }}
          >
            <DeleteIcon onClick={() => deleteDocument({ variables: { id } })} />
            <img alt={name} src={fileIcons[extension]} />
            <span>
              <p>{name}</p>
              <small>Sections: {sectionsKeys?.length}</small>
            </span>
          </DocumentRepresentation>
        )}
      />
    )

  useEffect(() => {
    setSelectedCtx({ history: [] })
    getDocuments()
  }, [])

  useEffect(() => {
    if (selectedDocument) {
      getFileContent({
        variables: {
          id: selectedDocument.id,
          start: selectedDocument.sectionsPage,
          length: 10,
        },
      })
    }
  }, [selectedDocument])

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%' }}>
      <div style={{ display: 'flex', height: '100%' }}>
        <FileManager>
          <span style={{ display: 'flex' }}>
            <span style={{ display: 'flex' }}>
              <button
                onClick={() => setShowChunks(false)}
                style={{
                  borderColor:
                    selectedDocument && showChunks ? 'transparent' : '#fffa',
                  transition: 'all 0.3s',
                }}
                type="button"
              >
                Files
              </button>
              {selectedDocument && (
                <button
                  onClick={() => setShowChunks(true)}
                  style={{
                    borderColor: !showChunks ? 'transparent' : '#fffa',
                    transition: 'all 0.3s',
                  }}
                  type="button"
                >
                  Sections
                </button>
              )}
              {showChunks &&
                selectedDocument &&
                selectedDocument.keysLng > 10 && (
                  <span
                    style={{
                      display: 'flex',
                      gap: '10px',
                      marginLeft: '75px',
                      color: '#fff',
                      lineHeight: 1.6,
                      fontSize: '12px',
                    }}
                  >
                    <ArrowLeftOutlined
                      onClick={() => {
                        setSelectedDocument(prev => {
                          const currentPosition = prev.sectionsPage

                          const prevPosition = Math.floor(currentPosition - 10)

                          if (prevPosition < 0) {
                            const lastPosition = prev.sectionsPage

                            return {
                              ...prev,
                              sectionsPage: lastPosition,
                            }
                          }

                          return {
                            ...prev,
                            sectionsPage: prevPosition,
                          }
                        })
                      }}
                    />
                    Page: {(selectedDocument.sectionsPage / 10) * 1 + 1} of{' '}
                    {Math.ceil(selectedDocument.keysLng / 10)}
                    <ArrowRightOutlined
                      onClick={() =>
                        setSelectedDocument(prev => {
                          const temp = { ...prev }
                          const nextPage = temp.sectionsPage + 10

                          const sectionsPage =
                            (temp.sectionsPage / 10) * 1 >
                            Math.floor(temp.keysLng / 10) - 1
                              ? 0
                              : nextPage

                          return {
                            ...temp,
                            sectionsPage,
                          }
                        })
                      }
                    />
                  </span>
                )}
            </span>
            <input
              accept=".md,.pdf,.docx,.html"
              id="add-file-to-kb"
              onChange={handleFileChange}
              ref={fileInputRef}
              style={{ display: 'none' }}
              type="file"
            />
            <FilePicker for="add-file-to-kb">
              <PlusCircleFilled />
            </FilePicker>
          </span>
          <div
            onClick={e => {
              if (!e.target.dataset.doc) setSelectedDocument(null)
            }}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'flex-start',
              gap: '12px',
              margin: '0 auto',
              padding: '10px',
              paddingTop: '46px',
            }}
          >
            {chunksOrDocs()}
          </div>
        </FileManager>
      </div>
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
    </div>
  )
}

export default RagTest
