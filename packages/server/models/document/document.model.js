/* eslint-disable global-require */
const { logger, fileStorage, BaseModel } = require('@coko/server')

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
      required: ['name', 'extension'],
      properties: {
        id: { type: 'string', format: 'uuid' },
        name: { type: 'string' },
        extension: { type: 'string' },
        sectionsKeys: { type: 'array', items: { type: 'string' } },
        created: { type: 'string', format: 'date-time' },
      },
    }
  }

  static async getAlldocuments() {
    return this.query().select('*').from(this.tableName)
  }

  static async createDocument(name, extension, sectionsKeys, tr) {
    return this.insert({ name, extension, sectionsKeys }, { tr })
  }

  static async deleteFolder() {
    try {
      await fileStorage.deleteFiles(this.sectionsKeys)
      await this.query().delete().where('id', this.id)
      logger.info('Folder deleted successfully.')
    } catch (error) {
      logger.error('Error deleting folder:', error)
      throw error
    }
  }
}

module.exports = Document
