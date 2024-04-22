exports.up = knex => {
  return knex.schema.createTable('sections', table => {
    table.uuid('id').primary()
    table
      .timestamp('created', { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now())
    table.text('type')
    table
      .timestamp('updated', { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now())
    table.uuid('documentId').notNullable()
    table.text('content').notNullable()
    table.foreign('documentId').references('id').inTable('documents')
  })
}

exports.down = knex => {
  return knex.schema.dropTable('sections')
}
