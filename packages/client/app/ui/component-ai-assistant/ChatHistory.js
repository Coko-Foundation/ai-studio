/* stylelint-disable no-descending-specificity */
import React, { useContext, useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import styled, { keyframes } from 'styled-components'
import { fadeIn } from '@coko/client'
import { debounce } from 'lodash'
import { CssAssistantContext } from './hooks/CssAssistantContext'
import { htmlTagNames } from './utils'
import logoSmall from '../../../static/AI Design Studio-Icon.svg'
import userSmall from '../../../static/user-icon.svg'

const chatFadeIn = keyframes`
  0% {
    opacity: 0;
    transform: translateX(-100%);
  }

  100% {
    opacity: 1;
    transform: translateX(0);
  }
`

const ChatHistoryContainer = styled.div`
  --profile-picture-size: 25px;
  --message-header-gap: 8px;

  background: #f5f5f5;
  display: flex;
  flex-direction: column;
  height: 98%;
  overflow: auto;
  padding: 25px;
  position: relative;
  scroll-behavior: smooth;
  transition: width 0.5s;
  user-select: none;
  white-space: pre-line;

  ::-webkit-scrollbar {
    height: 5px;
    width: 5px;
  }

  ::-webkit-scrollbar-thumb {
    background: #0004;
    border-radius: 5px;
    width: 5px;
  }

  ::-webkit-scrollbar-track {
    background: #fff0;
    padding: 5px;
  }

  > * {
    animation: ${fadeIn} 1s;
    margin: 0 0 1em;
    padding: 2px 0;
  }
`

const MessageContainer = styled.div`
  animation: ${chatFadeIn} 0.5s;
  color: #555;
  display: flex;
  flex-direction: column;
  margin-bottom: 10px;
  opacity: ${p => (p.forgotten ? 0.5 : 1)};
  padding: 10px;
`

const MessageHeader = styled.div`
  align-items: center;
  display: flex;
  gap: var(--message-header-gap);
  justify-content: space-between;
  width: 100%;

  svg {
    animation: ${fadeIn} 0.5s;
  }

  > span {
    display: flex;
    gap: var(--message-header-gap);
  }

  span > img,
  span > span {
    align-items: center;
    border-radius: 50%;
    display: flex;
    height: var(--profile-picture-size);
    justify-content: center;
    object-fit: contain;
    width: var(--profile-picture-size);
  }

  span {
    line-height: 1;

    img {
      margin-top: -5px;
    }
  }

  span > span {
    font-size: 12px;
  }
`

const MessageContent = styled.div`
  border-left: 3px solid #0002;
  display: flex;
  flex-direction: column;
  margin: 3px
    calc(var(--message-header-gap) + var(--profile-picture-size) - 2px);
  padding: var(--message-header-gap);

  * {
    line-height: 1.3;
    margin: 5px;
  }

  p {
    margin: 0;
    padding-left: 15px;
  }

  ol,
  ul {
    padding: 0 0.5rem;
    display: flex;
    flex-direction: column;
  }

  li {
    display: flex;
    align-items: center;

    * {
      margin: 0;
      padding: 0;
    }

    strong {
      padding: 0.1rem 0.5rem;
      border: 1px solid #0002;
      margin-bottom: 0.2rem;
      box-shadow: 0 0 2px #0002;
      background-color: #e5e5e5;
      border-radius: 0.8rem;
      &::before {
        margin-right: 5px;
        align-self: flex-start;
        content: '•';
      }
    }

    p {
      margin-bottom: 10px;
    }
  }
`

// TODO: pass currentUser as prop
const ChatHistory = ({ nomessages, ...props }) => {
  const { selectedCtx, htmlSrc, feedback, deleteLastMessage, settings } =
    useContext(CssAssistantContext)

  const threadRef = useRef(null)

  const debouncedScroll = debounce(() => {
    threadRef.current.scrollTop = threadRef.current.scrollHeight
  }, 1000)

  useEffect(() => {
    const observer = new MutationObserver(mutations => {
      mutations.forEach(
        mutation =>
          mutation.type === 'childList' &&
          threadRef?.current &&
          debouncedScroll(),
      )
    })

    const chatContainer = threadRef.current

    if (chatContainer) {
      observer.observe(chatContainer, { childList: true })
    }

    return () => observer.disconnect()
  }, [feedback])

  return (
    <ChatHistoryContainer ref={threadRef} {...props}>
      {selectedCtx?.history?.length > 0 ? (
        selectedCtx.history.map(({ role, content }, i) => {
          const forgotten =
            i < selectedCtx.history.length - settings.chat.historyMax - 1

          return (
            // eslint-disable-next-line react/no-array-index-key
            <span key={role + content + i}>
              <MessageContainer
                forgotten={forgotten}
                onLoad={e =>
                  e.target.scrollIntoView({ behavior: 'smooth', block: 'end' })
                }
                style={
                  i !== 0
                    ? { borderTop: '1px solid #0002', paddingTop: '18px' }
                    : {}
                }
              >
                <MessageHeader>
                  {role === 'user' ? (
                    <span>
                      <img
                        alt="user-profile"
                        src={userSmall}
                        style={{ background: 'var(--color-blue)' }}
                      />
                      <strong>@You</strong>
                    </span>
                  ) : (
                    <span>
                      <img
                        alt=""
                        src={logoSmall}
                        style={{ borderRadius: 0, marginTop: '-10px' }}
                      />
                      <strong>AI Design Studio</strong>
                    </span>
                  )}
                  {i === selectedCtx.history.length - 1 && (
                    <settings.Icons.DeleteIcon
                      onClick={deleteLastMessage}
                      svgProps={{
                        style: {
                          width: '20px',
                          height: '20px',
                        },
                      }}
                      title="Remove from history (not undoable)"
                    />
                  )}
                  {forgotten && <small>- forgotten -</small>}
                </MessageHeader>

                <MessageContent>
                  <ReactMarkdown>{content}</ReactMarkdown>
                </MessageContent>
              </MessageContainer>
            </span>
          )
        })
      ) : (
        <span
          style={{
            color: '#777',
            background: '#fff',
            padding: '10px',
            borderRadius: '5px',
            textAlign: 'center',
          }}
        >
          {nomessages ||
            `Make your first prompt related to ${
              selectedCtx?.node === htmlSrc
                ? 'the Article'
                : `this ${
                    selectedCtx?.tagName
                      ? htmlTagNames[selectedCtx?.tagName]
                      : 'selected'
                  }`
            }`}
        </span>
      )}
    </ChatHistoryContainer>
  )
}

export default ChatHistory
