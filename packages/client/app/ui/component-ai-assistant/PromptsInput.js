/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable react/prop-types */
import React, { useEffect, useContext } from 'react'
import styled from 'styled-components'
import { debounce } from 'lodash'
import { rotate360 } from '@coko/client'
import PropTypes from 'prop-types'
import { CameraOutlined, CloseOutlined } from '@ant-design/icons'
import { autoResize, callOn } from './utils'
import { CssAssistantContext } from './hooks/CssAssistantContext'

const StyledForm = styled.form`
  --color: #00495c;
  --color-border: #0004;
  --font-size: 14px;
  align-items: center;
  background-color: #fffe;
  border: 1px solid var(--color-border);
  border-radius: 5px;
  display: flex;
  font-size: var(--font-size);
  gap: 8px;
  height: fit-content;
  min-height: 32px;
  justify-content: center;
  margin: 0;
  overflow: auto;
  padding: 0.4rem 0.8rem;
  position: relative;
  transition: all 1s;
  filter: ${p => (p.$enabled ? 'none' : 'grayscale(100%)')};
  opacity: ${p => (p.$enabled ? '1' : '0.3')};
  width: 500px;
  > span > span {
    border: 1px solid #0002;
    width: fit-content;
    border-radius: 0.3rem;
    padding: 0.3rem;
    display: flex;
    flex-direction: column;
  }
  img {
    border-radius: 0.5rem;
    height: 50px;
    width: 70px;
    object-fit: contain;
  }
  textarea {
    --height: ${p => p.height || `22px`};
    background: none;
    border: none;
    caret-color: var(--color);
    font-size: inherit;
    height: var(--height);
    max-height: 100px;
    outline: none;
    overflow-y: auto;
    resize: none;
    width: 100%;
  }
`

export const StyledSpinner = styled.div`
  display: flex;
  height: fit-content;
  width: 24px;

  &::after {
    animation: ${rotate360} 1s linear infinite;
    border: 2px solid #00495c;
    border-color: #00495c transparent;
    border-radius: 50%;
    /* stylelint-disable-next-line string-quotes */
    content: ' ';
    display: block;
    height: 18px;
    margin: 1px;
    width: 18px;
  }
`

const PromptsInput = ({ disabled, className, loading, onSend, ...rest }) => {
  const {
    selectedCtx,
    history,
    userPrompt,
    userImages,
    setUserPrompt,
    setUserImages,
    promptRef,
    onHistory,
    settings: {
      Icons: { SendIcon },
    },
  } = useContext(CssAssistantContext)

  useEffect(() => {
    debouncedResize()
  }, [userPrompt])

  const handleChange = ({ target }) => {
    if (loading || disabled) return
    setUserPrompt(target.value)
    debouncedResize()
  }

  const handleImageUpload = e => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()

    reader.onload = ({ target: { result: base64Img } }) => {
      setUserImages(base64Img)
    }

    reader.readAsDataURL(file)
    e.target.value = null
  }

  const handleKeydown = e => {
    if (disabled) return
    callOn(e.key, {
      Enter: () => !e.shiftKey && onSend(e),
      ArrowDown: () => {
        if (!e.shiftKey) return
        const userHistory = selectedCtx.history.filter(v => v.role === 'user')
        if (userHistory.length < 1) return
        history.current.prompts.index > 0
          ? (history.current.prompts.index -= 1)
          : (history.current.prompts.index = userHistory.length - 1)

        history.current.prompts.active &&
          setUserPrompt(userHistory[history.current.prompts.index].content)
        history.current.prompts.active = true
      },
      ArrowUp: () => {},
      z: () => {
        e.ctrlKey && onHistory.apply('undo')
      },
      y: () => {
        e.ctrlKey && onHistory.apply('redo')
      },
      default: () =>
        history.current.prompts.active &&
        (history.current.prompts.active = false),
    })
  }

  const debouncedResize = debounce(() => {
    autoResize(promptRef.current)
  }, 300)

  return (
    <StyledForm $enabled={!disabled} className={className}>
      <>
        <input
          accept=".png,.jpg,.webp,.gif,.jpeg"
          id="add-file-to-prompt"
          onChange={handleImageUpload}
          style={{ display: 'none' }}
          type="file"
        />
        <label contextMenu="form" htmlFor="add-file-to-prompt">
          <CameraOutlined style={{ color: 'var(--color-blue)' }} />
        </label>
      </>
      <span style={{ display: 'flex', width: '100%', alignItems: 'center' }}>
        <textarea
          disabled={disabled}
          onChange={handleChange}
          onKeyDown={handleKeydown}
          ref={promptRef}
          value={userPrompt}
          {...rest}
        />
        {userImages && (
          <span style={{ gap: '3px' }}>
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                marginTop: '-2px',
              }}
            >
              <small style={{ color: 'var(--color-blue)' }}>Images:</small>
              <CloseOutlined
                onClick={() => {
                  setUserImages('')
                }}
                style={{ width: '8px' }}
              />
            </span>
            <img alt="userimage" src={userImages} />
          </span>
        )}
      </span>
      {loading ? (
        <StyledSpinner />
      ) : (
        <SendIcon
          onClick={e => userPrompt.length > 1 && !disabled && onSend()}
          style={{
            filter: userPrompt.length < 2 ? 'grayscale(100)' : 'none',
            transform: 'scale(1.6)',
            opacity: userPrompt.length < 2 ? '0.5' : 1,
          }}
        />
      )}
    </StyledForm>
  )
}

PromptsInput.propTypes = {
  disabled: PropTypes.bool,
  className: PropTypes.string,
}

PromptsInput.defaultProps = {
  disabled: false,
  className: '',
}

export default PromptsInput
