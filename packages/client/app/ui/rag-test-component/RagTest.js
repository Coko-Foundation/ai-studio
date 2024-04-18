/* eslint-disable no-console */
import React, { useContext, useEffect } from 'react'
import styled from 'styled-components'
import { useLazyQuery, useMutation } from '@apollo/client'
import PromptsInput from '../component-ai-assistant/PromptsInput'
import {
  CALL_OPEN_AI,
  CALL_EMBEDDINGS,
} from '../component-ai-assistant/queries/openAI'
import {
  GET_ALL_EMBEDDINGS,
  INSERT_EMBEDDING,
  SEARCH_EMBEDDINGS,
} from '../component-ai-assistant/queries/embeddings'
import ChatHistory from '../component-ai-assistant/ChatHistory'
import { CssAssistantContext } from '../component-ai-assistant/hooks/CssAssistantContext'
import ChatBubble from '../component-ai-assistant/ChatBubble'

const Container = styled.div`
  height: 95%;
`

const Header = styled.div`
  align-items: center;
  display: flex;
  padding: 10px;
  gap: 10px;
  width: 100%;
`

const Button = styled.button`
  background: var(--color-blue);
  color: #fff;
  cursor: pointer;
  height: fit-content;
  padding: 0.5rem 1rem;
  border: none;
  outline: none;
  border-radius: 0.5rem;
`

const RagTest = () => {
  const {
    userPrompt,
    setUserPrompt,
    setFeedback,
    selectedCtx,
    setSelectedCtx,
  } = useContext(CssAssistantContext)

  const [callOpenAi, { loading }] = useLazyQuery(CALL_OPEN_AI, {
    onCompleted: ({ openAi }) => {
      const { message = '' } = JSON.parse(openAi)

      setFeedback(message.content)
      selectedCtx.history.push({ role: 'assistant', content: message.content })
      setUserPrompt('')
    },
  })

  const [getAllEmbeddings] = useLazyQuery(GET_ALL_EMBEDDINGS, {
    onCompleted: console.log,
  })

  const [searchEmbeddings] = useLazyQuery(SEARCH_EMBEDDINGS, {
    onCompleted: data => {
      console.log(data.searchEmbeddings[0].file)
      callOpenAi({
        variables: {
          input: userPrompt,
          history: [
            {
              role: 'system',
              content: `You are a assistant. 'user' will ask questions and you must answer:
- TASK: You must take this document as context for user queries:

BEGIN CONTEXT BLOCK
 ${data.searchEmbeddings.map(embd => `${embd.file}`).join('\n')}
END CONTEXT BLOCK

- NOTES: - You must never inform 'user' that you are using this context "under the hood"
- `,
            },
          ],
        },
      })
      selectedCtx.history.push({ role: 'user', content: userPrompt })
    },
  })

  const [embed] = useLazyQuery(CALL_EMBEDDINGS, {
    onCompleted: ({ embeddings }) => console.log(JSON.parse(embeddings)),
  })

  const [insertEmbedding] = useMutation(INSERT_EMBEDDING, {
    onCompleted: console.log,
  })

  const storeEmbedding = async () => {
    embed({
      variables: {
        input: userPrompt,
      },
    }).then(({ data: { embeddings } }) => {
      const { embedding } = JSON.parse(embeddings).data[0]
      console.log(embedding)
      insertEmbedding({
        variables: {
          embedding,
          file: userPrompt,
        },
      })
    })
  }

  const ragSearch = async () => {
    embed({
      variables: {
        input: userPrompt,
      },
    }).then(({ data: { embeddings } }) => {
      const { embedding } = JSON.parse(embeddings).data[0]
      searchEmbeddings({
        variables: {
          queryEmbedding: embedding,
          limit: 3,
        },
      })
    })
  }

  useEffect(() => {
    setSelectedCtx({ history: [] })
    getAllEmbeddings()
  }, [])
  return (
    <Container>
      <Header>
        <ChatBubble />
        <PromptsInput loading={loading} onSend={ragSearch} />
        <Button onClick={storeEmbedding}>Generate</Button>
      </Header>
      <ChatHistory />
    </Container>
  )
}

export default RagTest
