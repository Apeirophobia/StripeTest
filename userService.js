const pool = require('./db');

async function createUser(username, email, hashedPassword) {

    try {

        const {rows} = await pool.query(
            'insert into users (username, email, password) values ($1, $2, $3) returning *', [username, email, hashedPassword]
        );

        console.log(rows[0]);
    } catch (err) {
        console.log('createUser: ', err);

    }

}

async function checkIfUserExistsByEmailOrUsername(email, username)
{
    try {
        const {rows} = await pool.query(
            'select * from users where email = $1 or username = $2', [email, username]
        );

        console.log(rows[0]);

        return rows[0] || false;
    } catch (err)
    {
        console.log("CheckIfUserExistsByEmail: ", err);
    }
}

async function getHashedPasswordByEmail(email) {
    try {
        const {rows} = await pool.query(
            'select password from users where email = $1', [email]
        );
        // console.log(rows[0]);

        return rows[0].password;
    } catch (err) {
        console.log("getHashedPasswordByEmail: ", err);
    }
}

async function getCustomerId(email)
{
    try {

        // console.log(id, " - getCustomerId");
        const {rows} = await pool.query(
            'select * from users where email = $1', [email]
        );
        console.log(rows[0]);

        return rows[0].customer_id;
    } catch (err)
    {
        console.log('getCustomerId: ', err);
    }
    
}

async function setCustomerId(customer_id, email)
{
    try {
        console.log(email, customer_id);
        const {rows} = await pool.query(
            'update users set customer_id = $1 where email = $2', [customer_id, email]
        );

        console.log("Sucessfully set customerid: ", rows[0]);

        return rows[0];
    } catch (err) {
        console.log("setCustomerId: ", err);
    }
}

module.exports = {
    createUser,
    checkIfUserExistsByEmailOrUsername,
    getHashedPasswordByEmail,
    getCustomerId,
    setCustomerId
}