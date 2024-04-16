exports.up = knex => {
  return knex.schema
    .createTable('embeddings_table', table => {
      table.uuid('id').primary()
      table
        .timestamp('created', { useTz: true })
        .notNullable()
        .defaultTo(knex.fn.now())
      table.jsonb('metadata')
      table.text('file')
    })
    .then(() => {
      return knex.raw(`
        ALTER TABLE embeddings_table
        ADD COLUMN embedding VECTOR(128);
      `)
    })
    .then(() => {
      return knex.raw(`
        CREATE INDEX embeddings_embedding_idx
        ON embeddings_table USING hnsw (embedding vector_cosine_ops)
        WITH (m = 16, ef_construction = 100);
      `)
    })
}

exports.down = knex => {
  return knex.schema.dropTable('embeddings_table').then(() => {
    return knex.raw('DROP INDEX embeddings_embedding_idx')
  })
}
