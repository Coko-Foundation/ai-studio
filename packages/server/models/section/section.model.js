/* eslint-disable global-require */
const { BaseModel } = require('@coko/server')

class Section extends BaseModel {
  static get tableName() {
    return 'sections'
  }

  static get schema() {
    return {
      type: 'object',
      required: ['documentId', 'content'],
      properties: {
        id: { type: 'string', format: 'uuid' },
        documentId: { type: 'string', format: 'uuid' },
        content: { type: 'string' },
        created: { type: 'string', format: 'date-time' },
      },
    }
  }

  static get relationMappings() {
    const Document = require('../document/document.model')
    const Embedding = require('../embeddings/embedding.model')
    return {
      document: {
        relation: BaseModel.BelongsToOneRelation,
        modelClass: Document,
        join: {
          from: 'sections.documentId',
          to: 'documents.id',
        },
      },
      embedding: {
        relation: BaseModel.HasOneRelation,
        modelClass: Embedding,
        join: {
          from: 'sections.id',
          to: 'embeddings_table.sectionId',
        },
      },
    }
  }
}

module.exports = Section
