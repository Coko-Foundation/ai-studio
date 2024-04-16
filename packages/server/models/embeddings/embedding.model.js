const { BaseModel } = require('@coko/server')

class Embedding extends BaseModel {
  static get tableName() {
    return 'embeddings_table'
  }

  constructor(properties) {
    super(properties)
    this.type = 'settings'
  }

  static get schema() {
    return {
      type: 'object',
      required: ['id', 'created', 'metadata', 'file', 'embedding'],
      properties: {
        id: { type: 'string', format: 'uuid' },
        created: { type: 'string', format: 'date-time' },
        metadata: { type: 'object' },
        file: { type: 'string', format: 'uri' },
        embedding: { type: 'array', items: { type: 'number' } },
      },
    }
  }

  static async indexedSimilaritySearch(queryEmbedding, limit = 10) {
    return this.query()
      .select('*')
      .from('embeddings')
      .whereRaw(`embedding <-> ? < ?`, [queryEmbedding, 0.7])
      .orderByRaw(`embedding <-> ? ASC`, [queryEmbedding])
      .limit(limit)
  }

  static async insertNewEmbedding(metadata, file, embedding) {
    return this.query().insert({
      metadata,
      file,
      embedding,
    })
  }
}

module.exports = Embedding
