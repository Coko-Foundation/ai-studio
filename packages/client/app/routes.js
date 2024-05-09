import React from 'react'
import { Route, Switch, Redirect, Link } from 'react-router-dom'

import styled from 'styled-components'
import { CssAssistantProvider } from './ui/component-ai-assistant/hooks/CssAssistantContext'
import AiPDFDesigner from './ui/component-ai-assistant/AiPDFDesigner'
import GlobalStyles from './globalStyles'
import {
  initialPagedJSCSS,
  loadFromLs,
} from './ui/component-ai-assistant/utils'
import RagTest from './ui/rag-test-component/RagTest'
import AIStudioLogoSquare from '../static/AI Design Studio-Icon.svg'
import TalkToYourDocsImg from '../static/TTYD.svg'

// TODO: Remove when db is set up
const passedSettings = loadFromLs('storedsession')?.settings

const Designer = () => (
  <AiPDFDesigner
    passedCss={initialPagedJSCSS}
    passedSettings={passedSettings}
  />
)

const FlexCol = styled.div`
  display: flex;
  flex-direction: column;
  text-decoration: none;
  font-size: 18px;
  color: #888;

  img {
    height: 180px;
    object-fit: contain;
  }
`

const StyledLink = styled(Link)`
  * {
    filter: drop-shadow(0px 0px 4px #00000011);
  }
  background-color: #fff;
  text-decoration: none;
  color: var(--color-blue);
  padding: 2rem 3.5rem 0.5rem 3rem;
  border-radius: 1rem;
  border: 1px solid #0004;
  opacity: 0.9;
  box-shadow: 0 0 8px #0002;
  transition: transform 0.4s, opacity 0.4s;

  &:hover {
    opacity: 1;
    transform: scale(1.05);
  }
`

const Home = () => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        gap: '40px',
        background: '#f5f5f5',
      }}
    >
      <StyledLink to="/aipdfdesigner">
        <FlexCol>
          <img alt="Ai Design Studio" src={AIStudioLogoSquare} />
          <p
            style={{
              alignSelf: 'center',
              marginTop: '25px',
              paddingLeft: '0.5rem',
            }}
          >
            AI Design Studio
          </p>
        </FlexCol>
      </StyledLink>
      <StyledLink to="/ragtest">
        <FlexCol>
          <img alt="Talk to your Documents" src={TalkToYourDocsImg} />
          <p
            style={{
              alignSelf: 'center',
              marginTop: '25px',
              paddingLeft: '0.5rem',
            }}
          >
            Talk to your Documents
          </p>
        </FlexCol>
      </StyledLink>
    </div>
  )
}

const routes = (
  <CssAssistantProvider>
    <GlobalStyles />
    <Switch>
      <Route component={Home} path="/home" />
      <Route component={RagTest} exact path="/ragtest" />
      <Route component={Designer} path="/aipdfdesigner" />
      <Redirect from="/" to="/home" />
    </Switch>
  </CssAssistantProvider>
)

export default routes
