const { BaseModel, logger } = require('@coko/server')
const { callOn } = require('../../utilities/utils')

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
        file: { type: 'string' }, // to be removed when i can stream the file from fh
        embedding: { type: 'array', items: { type: 'number' } },
        storedObjectKey: { type: 'string' },
        section: { type: 'string' }, // contains the section name and the index separated by "|": "<sectionname>|<index>"
      },
    }
  }

  static async getAllEmbeddings() {
    return this.query().select('*').from(this.tableName)
  }

  static async indexedSimilaritySearch(
    queryEmbedding,
    limit = 10,
    metric = 'cosine',
  ) {
    const operator = callOn(metric, {
      euclidean: () => '<->', // vector_l2_ops
      cosine: () => '<=>', // vector_cosine_ops
      inner_product: () => '<#>', // vector_inner_product_ops
      default: () => '<=>', // default to cosine
    })

    const qEmbedding = JSON.stringify(queryEmbedding)
      .replaceAll('{', '[')
      .replaceAll('}', ']')

    return this.query()
      .select('*')
      .from(this.tableName)
      .whereRaw(`embedding ${operator} ? < ?`, [qEmbedding, 0.7])
      .orderByRaw(`embedding ${operator} ? ASC`, [qEmbedding])
      .limit(limit)
  }

  static async insertNewEmbedding({
    file,
    embedding,
    storedObjectKey,
    section,
    index,
    trx,
  }) {
    return this.query(trx).insert({
      file,
      embedding,
      storedObjectKey,
      section: `${section}|${index}`,
    })
  }

  static async deleteByStoredObjectKey(storedObjectKey) {
    try {
      const result = await this.query()
        .delete()
        .where('storedObjectKey', storedObjectKey)

      if (result) {
        logger.info(
          `Successfully deleted embeddings with storedObjectKey: ${storedObjectKey}`,
        )
        return true
      }

      logger.warn(
        `No embeddings found with storedObjectKey: ${storedObjectKey}`,
      )
      return false
    } catch (error) {
      logger.error(
        `Error deleting embeddings with storedObjectKey: ${storedObjectKey}`,
        error,
      )
      throw error
    }
  }
}

module.exports = Embedding
