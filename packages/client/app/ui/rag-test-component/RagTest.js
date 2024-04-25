/* eslint-disable react/no-unknown-property */
/* eslint-disable no-console */
import React, { useContext, useEffect, useState } from 'react'
import styled from 'styled-components'
import { useLazyQuery, useMutation } from '@apollo/client'
import { takeRight /* truncate */ } from 'lodash'
import { PlusCircleFilled } from '@ant-design/icons'
import PromptsInput from '../component-ai-assistant/PromptsInput'
import {
  CALL_OPEN_AI,
  CALL_EMBEDDINGS,
} from '../component-ai-assistant/queries/openAI'
import {
  GET_ALL_EMBEDDINGS,
  SEARCH_EMBEDDINGS,
} from '../component-ai-assistant/queries/embeddings'
import ChatHistory from '../component-ai-assistant/ChatHistory'
import { CssAssistantContext } from '../component-ai-assistant/hooks/CssAssistantContext'
import ChatBubble from '../component-ai-assistant/ChatBubble'
import {
  CREATE_DOCUMENT,
  GET_DOCUMENTS,
} from '../component-ai-assistant/queries/documentAndSections'
import mdIcon from '../../../static/md.svg'

const fileIcons = {
  markdown: mdIcon,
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
  background-color: #f3f3f3;
  display: flex;
  flex-direction: column;
  gap: 5px;
  border-radius: 10px;
  border: 1px solid #0002;
  box-shadow: 0 0 5px #0002;
  padding: 10px;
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
      word-break: break-all;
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
  border-radius: 10px;
  border: 1px solid #0002;
  box-shadow: 0 0 5px #0002;
  padding: 10px;
  margin: 5px;
  width: 150px;
  > img {
    width: 50px;
  }
  > span {
    display: flex;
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

  // #region GQL hooks --------------------------------------------------------------
  const [callOpenAi, { loading }] = useLazyQuery(CALL_OPEN_AI, {
    onCompleted: ({ openAi }) => {
      const { message = '' } = JSON.parse(openAi)

      setFeedback(message.content)
      selectedCtx.history.push({ role: 'assistant', content: message.content })
      setUserPrompt('')
    },
  })

  const [getEmbeddings, { data: filesRepresentation }] =
    useLazyQuery(GET_ALL_EMBEDDINGS)

  const [searchEmbeddings, { loading: searching }] =
    useLazyQuery(SEARCH_EMBEDDINGS)

  const [createEmbedding] = useLazyQuery(CALL_EMBEDDINGS, {
    onCompleted: ({ embeddings }) => console.log(JSON.parse(embeddings)),
  })

  const [createDocument, { loading: inserting }] = useMutation(
    CREATE_DOCUMENT,
    {
      refetchQueries: [GET_DOCUMENTS, GET_ALL_EMBEDDINGS],
    },
  )

  const [getDocuments, { data: documents }] = useLazyQuery(GET_DOCUMENTS, {
    onCompleted: console.log,
  })
  // #endregion GQL hooks -----------------------------------------------------------

  // #region Handlers ---------------------------------------------------------------
  const handleFileChange = async e => {
    const file = e.target.files[0]

    if (file) {
      await createDocument({
        variables: {
          file,
          name: file.name,
          mimetype: file.type || 'text/plain',
        },
      })
        .then(() => getDocuments())
        .then(() => getEmbeddings())
    }
  }
  // #endregion Handlers ---------------------------------------------------------------

  // const processMarkdownContent = content => {
  //   const sections = content.split(/(?=^#{1,6}\s)/gm)
  //   sections.forEach(section => {
  //     createEmbeddingForSection(section)
  //   })
  // }

  // const createEmbeddingForSection = async section => {
  //   const { data } = await createEmbedding({
  //     variables: {
  //       input: section,
  //     },
  //   })

  //   const { embedding } = JSON.parse(data.embeddings).data[0]
  //   console.log(embedding)
  //   insertEmbedding({
  //     variables: {
  //       embedding,
  //       file: section,
  //     },
  //   }).then(() => getEmbeddings())
  // }

  const ragSearch = async e => {
    e.preventDefault()
    const prompt = userPrompt
    if (loading || inserting || searching) return
    createEmbedding({
      variables: {
        input: prompt,
      },
    }).then(({ data: { embeddings } }) => {
      const { embedding } = JSON.parse(embeddings).data[0]
      searchEmbeddings({
        variables: {
          queryEmbedding: embedding,
          limit: 3,
        },
      }).then(({ data }) => {
        selectedCtx.history.push({ role: 'user', content: prompt })
        console.log(data)
        callOpenAi({
          variables: {
            input: prompt,
            history: [
              {
                role: 'system',
                content: `You are a assistant. 'user' will ask questions and you must answer:
- TASK: You must take this document as context for user queries:
${
  data?.searchEmbeddings
    ? `BEGIN CONTEXT BLOCK
 ${data.searchEmbeddings.map(embd => `${embd.file}`).join('\n')}
END CONTEXT BLOCK`
    : ''
}
- NOTES: - You must never inform 'user' that you are using this context "under the hood"
`,
              },
              ...(takeRight(selectedCtx.history, settings.chat.historyMax) ||
                []),
            ],
          },
        })
      })
    })
  }

  const chunksOrDocs = () => {
    if (showChunks) {
      return filesRepresentation?.getAllEmbeddings?.length > 0 ? (
        filesRepresentation.getAllEmbeddings
          .map(files => (
            <ChunkRepresentation>
              <span>
                <strong>ID:</strong>
                <p>{files.id}</p>
              </span>
              <span>
                <p>{files.file}</p>
              </span>
            </ChunkRepresentation>
          ))
          .reverse()
      ) : (
        <p style={{ color: '#777', textAlign: 'center' }}>
          There is no sections added to the knowledge base
        </p>
      )
    }

    return documents?.getDocuments?.length > 0 ? (
      documents.getDocuments
        .map(document => (
          <DocumentRepresentation>
            <img alt={document.name} src={fileIcons[document.mimetype]} />
            <span>
              <p>{document.name}</p>
            </span>
          </DocumentRepresentation>
        ))
        .reverse()
    ) : (
      <p style={{ color: '#777', textAlign: 'center' }}>
        There is no document added to the knowledge base
      </p>
    )
  }

  useEffect(() => {
    setSelectedCtx({ history: [] })
    getEmbeddings()
    getDocuments()
  }, [])

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%' }}>
      <div style={{ display: 'flex', height: '100%' }}>
        <FileManager>
          <span style={{ display: 'flex' }}>
            <span style={{ display: 'flex' }}>
              <button
                onClick={() => setShowChunks(false)}
                style={{
                  borderColor: showChunks ? 'transparent' : '#fffa',
                  transition: 'all 0.3s',
                }}
                type="button"
              >
                Files
              </button>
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
            </span>
            <input
              id="add-file-to-kb"
              onChange={handleFileChange}
              style={{ display: 'none' }}
              type="file"
            />
            <FilePicker for="add-file-to-kb">
              <PlusCircleFilled />
            </FilePicker>
          </span>
          <div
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
            onSend={ragSearch}
          />
        </Header>
        <Chat nomessages="Talk to your documents" />
      </Container>
    </div>
  )
}

export default RagTest
