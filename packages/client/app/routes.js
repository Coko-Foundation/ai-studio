import React from 'react'
import { Route, Switch } from 'react-router-dom'
import { PageLayout } from '@coko/client'

import { CssAssistantProvider } from './ui/component-ai-assistant/hooks/CssAssistantContext'
import AiPDFDesigner from './ui/component-ai-assistant/AiPDFDesigner'
import GlobalStyles from './globalStyles'
import {
  initialPagedJSCSS,
  loadFromLs,
} from './ui/component-ai-assistant/utils'
import RagTest from './ui/rag-test-component/RagTest'

// TODO: Remove when db is set up
const passedSettings = loadFromLs('storedsession')?.settings

const routes = (
  <CssAssistantProvider>
    <GlobalStyles />
    <RagTest />
    {/* <AiPDFDesigner
      passedCss={initialPagedJSCSS}
      passedSettings={passedSettings}
    /> */}
  </CssAssistantProvider>
)

export default routes
