const pool = require('./db.js');

async function getProductById(id)
{
    try {

        let {rows}= await pool.query(
        'select * from products where id = $1', [id]
        );

        return rows[0];

    } catch (err) {
        console.log('getProductById Failed: ', err);
    }
    
}

async function getAllProducts()
{
    try {
        let {rows} = await pool.query(
        'select * from products'
        );

        return rows;
    } catch (err) {
        console.log("getAllProducts Failed: ", err);
    }
}

module.exports = 
{
    getProductById,
    getAllProducts
}