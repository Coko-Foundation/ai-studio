/* eslint-disable global-require */
const { BaseModel, deleteFiles, logger } = require('@coko/server')
const { list } = require('@coko/server/src/services/fileStorage')

class Document extends BaseModel {
  static get tableName() {
    return 'documents'
  }

  static get jsonAttributes() {
    return ['sectionsKeys']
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
        sectionsKeys: { type: 'array', items: { type: 'string' } },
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

  static async createDocument(name, mimetype, sectionsKeys) {
    return this.insert({ name, mimetype, sectionsKeys })
  }

  static async deleteFolder() {
    try {
      const listResult = await list()

      const objectsInFolder = listResult.Contents.filter(object =>
        object.Key.startsWith(this.name),
      )

      const objectKeysToDelete = objectsInFolder.map(object => object.Key)

      await deleteFiles(objectKeysToDelete)
      await this.query().delete().where('id', this.id)
      logger.info('Folder deleted successfully.')
    } catch (error) {
      logger.error('Error deleting folder:', error)
      throw error
    }
  }
}

module.exports = Document
