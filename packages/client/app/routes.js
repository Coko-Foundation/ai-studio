import React from 'react'
import { CssAssistantProvider } from './ui/component-ai-assistant/hooks/CssAssistantContext'
import AiPDFDesigner from './ui/component-ai-assistant/AiPDFDesigner'
import GlobalStyles from './globalStyles'
import {
  initialPagedJSCSS,
  loadFromLs,
} from './ui/component-ai-assistant/utils'

// TODO: Remove when db is set up
const passedSettings = loadFromLs('storedsession')?.settings

const routes = (
  <CssAssistantProvider>
    <GlobalStyles />
    <AiPDFDesigner
      passedCss={initialPagedJSCSS}
      passedSettings={passedSettings}
    />
  </CssAssistantProvider>
)

export default routes
