require('dotenv').config();

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

async function createCustomer(username, email) {

    try {
        const customer = await stripe.customers.create({
        name: username,
        email: email
        });

        return customer;
    } catch (err){
        console.log('createCustomer: ', err);
    }
}


module.exports = {
    createCustomer
}
