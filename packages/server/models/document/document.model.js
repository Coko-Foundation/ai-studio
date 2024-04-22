/* eslint-disable global-require */
const { BaseModel } = require('@coko/server')

class Document extends BaseModel {
  static get tableName() {
    return 'documents'
  }

  constructor(properties) {
    super(properties)
    this.type = 'document'
  }

  static get schema() {
    return {
      type: 'object',
      required: ['name', 'mimetype'],
      properties: {
        id: { type: 'string', format: 'uuid' },
        name: { type: 'string' },
        mimetype: { type: 'string' },
        // fileId: { type: 'string', format: 'uuid' },
        created: { type: 'string', format: 'date-time' },
      },
    }
  }

  static get relationMappings() {
    const Section = require('../section/section.model')
    return {
      sections: {
        relation: BaseModel.HasManyRelation,
        modelClass: Section,
        join: {
          from: 'documents.id',
          to: 'sections.documentId',
        },
      },
    }
  }

  static async getAlldocuments() {
    return this.query().select('*').from(this.tableName)
  }

  static async createDocument(name, mimetype) {
    return this.insert({ name, mimetype })
  }
}

module.exports = Document
