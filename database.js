import { createPool } from 'mysql2/promise'

const pool = createPool({
    host: "localhost",
    user: "root",
    password: "123Segredo$",
    database: "todo"
})

export default pool;