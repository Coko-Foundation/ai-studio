const { BaseModel, logger } = require('@coko/server')

class Embedding extends BaseModel {
  static get tableName() {
    return 'embeddings_table'
  }

  constructor(properties) {
    super(properties)
    this.type = 'embedding'
  }

  static get schema() {
    return {
      type: 'object',
      required: ['file', 'embedding'],
      properties: {
        id: { type: 'string', format: 'uuid' },
        created: { type: 'string', format: 'date-time' },
        file: { type: 'string' },
        embedding: { type: 'array', items: { type: 'number' } },
      },
    }
  }

  static async getAllEmbeddings() {
    return this.query().select('*').from(this.tableName)
  }

  static async indexedSimilaritySearch(queryEmbedding, limit = 10) {
    logger.info(typeof queryEmbedding)

    const qEmbedding = JSON.stringify(queryEmbedding)
      .replaceAll('{', '[')
      .replaceAll('}', ']')

    return this.query()
      .select('*')
      .from(this.tableName)
      .whereRaw(`embedding <-> ? < ?`, [qEmbedding, 0.7])
      .orderByRaw(`embedding <-> ? ASC`, [qEmbedding])
      .limit(limit)
  }

  static async insertNewEmbedding(file, embedding) {
    return this.query().insert({
      file,
      embedding,
    })
  }
}

module.exports = Embedding
