const { logger } = require('@coko/server')

const defaultSettings = {
  gui: {
    showChatBubble: false,
    advancedTools: true,
  },
  editor: {
    contentEditable: true,
    enablePaste: true,
    selectionColor: {
      bg: 'var(--color-blue-alpha-2)',
      border: 'var(--color-blue-alpha-1)',
    },
  },
  snippetsManager: {
    enableSnippets: true,
    showCssByDefault: true,
    createNewSnippetVersions: false,
    markNewSnippet: true,
    snippets: [
      {
        className: 'excel-table',
        elementType: 'table',
        description:
          'Styles the table to resemble an Excel spreadsheet with professional styling.',
        classBody:
          "border-collapse: collapse; width: 100%;\n  th, td {\n    border: 1px solid #dddddd;\n    text-align: left;\n    padding: 8px;\n  }\n  th {\n    background-color: #f2f2f2;\n    color: #333;\n  }\n  tr:nth-child(even) {\n    background-color: #f9f9f9;\n  }\n  tr:hover {\n    background-color: #f1f1f1;\n  }\n  td {\n    font-family: Arial, sans-serif;\n  }\n  th {\n    font-family: 'Calibri', sans-serif;\n    font-weight: bold;\n  }\n",
      },
      {
        className: 'text-flow-around-image',
        elementType: 'any',
        description: 'Makes the text flow around the images',
        classBody: `img, figure, picture, svg {\n\tfloat: left;\n\tmargin-right: 2ch;\n}\np {\n\ttext-align: justify;\n}`,
      },
      {
        className: 'scale',
        elementType: 'any',
        description: 'scales the element',
        classBody: 'transform: scale(1.1);',
      },
      {
        className: 'grayscale',
        elementType: 'any',
        description: 'grayscale the element',
        classBody: 'filter: grayscale(100%);',
      },
      {
        className: 'tibetan-to-phonetics',
        description:
          'this is the snippet applied to all tibetan to phonetics translations',
        classBody: 'color: red;\nfont-style: italic;',
        elementType: 'any',
      },
    ],
  },
  chat: {
    historyMax: 6,
  },
}

exports.up = knex => {
  try {
    logger.info('migrating')

    return knex.schema.createTable('settings_table', table => {
      table.uuid('id').primary()
      table
        .timestamp('created', { useTz: true })
        .notNullable()
        .defaultTo(knex.fn.now())
      table.jsonb('gui').defaultTo(JSON.stringify(defaultSettings.gui))
      table.jsonb('editor').defaultTo(JSON.stringify(defaultSettings.editor))
      table
        .jsonb('snippets_manager')
        .defaultTo(JSON.stringify(defaultSettings.snippetsManager))
      table.jsonb('chat').defaultTo(JSON.stringify(defaultSettings.chat))
      table.text('type')
      table
        .timestamp('updated', { useTz: true })
        .notNullable()
        .defaultTo(knex.fn.now())
    })
  } catch (e) {
    logger.error('Settings: initial migration failed!')
    throw new Error(e)
  }
}

exports.down = knex => {
  return knex.schema.dropTable('settings_table')
}
