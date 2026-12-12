const { Client } = require('pg');
require('dotenv').config();

const client = new Client({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    port: process.env.DB_PORT|| 5432,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    // options: "-c search_path=public"
});

client.connect();

/*
client.query("select * from products", (res, err) => {
    if (err) {
        console.log(err);
        return;
    }

    console.log(res.rows);
})

*/
module.exports = client;