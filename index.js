require('dotenv').config();
const {getProductById, getAllProducts} = require('./productsService.js');


const {
    createUser, 
    checkIfUserExistsByEmailOrUsername,
    getHashedPasswordByEmail, 
    getCustomerId,
    setCustomerId } = require('./userService.js');
const {ConvertDataToJSON} = require('./jsonObjectService.js');

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const express = require("express");
const path = require("path");
// const { hasUncaughtExceptionCaptaureCallback } = require('process');
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const itemsJSON = require('./items.json');
// const { get } = require('http');
const cookieParser = require('cookie-parser');
const { createCustomer } = require('./customerService.js');



const app = express();

app.set('view engine', 'ejs');

app.set('views', path.join(__dirname, '/views'));

app.use(express.urlencoded({extended: true}));

app.use(cookieParser());

app.get('/', (req, res) => {
    return res.render('index');
});

app.get('/shop', async (req, res) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            console.log('Client not authorized to access this page');
            return res.redirect('/');
        }
        
        const decoded_token = await jwt.decode(req.cookies.token);
        const customerId = await getCustomerId(decoded_token.email);
        console.log(customerId)
        let productsArray = await getAllProducts();

        // console.log(productsArray);
        return res.render('shop.ejs', {products: productsArray, customerId: customerId});
    } catch (err) {
        console.log("SHOP GET CRASH: ", err); 
    }
});

app.post('/checkout/:id', async (req, res) => {

    // console.log(req.params.id);

    let reqId = parseInt(req.params.id);

    
    //console.log(reqId);

    try {
        data = await getProductById(reqId);
        let dataJSON = ConvertDataToJSON(data);

        const token = await jwt.decode(req.cookies.token);
        
        // console.log('cookies token: ', token);

        const customer_id = await getCustomerId(token.email);
            
        try {
            const session = await stripe.checkout.sessions.create({
            line_items: [
                // itemsJSON.items[1]
                dataJSON
            ],
            customer: customer_id,
            mode: 'payment',
            success_url: `http://localhost:3000/complete?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `http://localhost:3000/cancel`
            });

            // console.log(session);

            res.redirect(session.url);

        } catch (err) {
            console.log("Stripe Session Initiation unsuccsessfull: ", err);
            res.redirect("/shop");
        }    

    
    } catch (err) {
        console.log("Faulty Data: ", err);
    }

})

app.get('/complete', async (req, res) => {
    
    try {
        const session = await stripe.checkout.sessions.retrieve(req.query.session_id, {expand: ['subscription', 'subscription.plan.product']});
        console.log(session);
        let t_subscription = true;
        if (!session.subscription) {
            t_subscription = false;
        }

        // console.log("!!! SUBSCRIPTION CUSTOMER: ", session.customer, session.customer_details.email);
        if (t_subscription ) {
            await setCustomerId(session.customer, session.customer_details.email);
            // await stripe.customers.update(session.customer, {metadata: session.subscription.id});
            await stripe.customers.update(session.customer, {metadata: {active_subscriptions: session.subscription.id}});
        }

        return res.render("result.ejs", {valid: true, session: session, t_subscription: t_subscription});

    } catch (err) {
        console.log("GET /COMPLETE : ", err);
        return res.redirect('/shop');
    }

    
});

app.get('/cancel', (req, res) => {

    // res.render("result.ejs", {valid: false});
    res.redirect('/shop');
});

app.get('/callback', async (req, res) => {
    try {
        // let product = getProductById('2')
        // console.log(getProductById(1));
        
        // getProductById(2);

        //console.log(await getProductById(2))
        data = await getProductById(2);
        let dataJSON = ConvertDataToJSON(data);
        
        res.send(dataJSON);

    } catch (err) {
        console.log("callback: ", err);
    }
})

app.get('/subscribe', async (req, res) => {

    const plan = req.query.plan;

    if (!plan) {
        return res.send('Please select a plan!');
    }



    let priceId;

    try {

        switch (plan.toLowerCase()) {
            case 'starter':
                priceId = 'price_1Ty71gCX4jjUBX3La5rridsp';
                break;
            case 'pro':
                priceId = 'price_1Ty722CX4jjUBX3LWOc043B5';
                break;
            default:
                return res.send('Please select a valid plan!');

        }
        
        console.log(priceId);

        
        const token = await jwt.decode(req.cookies.token);
        
        // console.log('cookies token: ', token);

        const customer_id = await getCustomerId(token.email);

        if (customer_id != "null") {
            console.log(token, customer_id)

            let customer = await stripe.customers.retrieve(customer_id);
            console.log(customer.subscriptions)

            // return res.send('You have a customer id');
        }

        const session = await stripe.checkout.sessions.create({
            mode: 'subscription',
            line_items: [
                {
                    price: priceId,
                    quantity: 1
                }
                ],
            customer: customer_id,
            success_url: `http://localhost:3000/complete?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `http://localhost:3000/cancel`
            });
        
        // console.log(req.query.plan);
        return res.redirect(session.url);

    } catch (err) {
        console.log("GET /SUBSCRIBE : ", err);
        return res.redirect('/shop');
    }

    res.send(req.query);
});

app.get('/customers/:customerId', async (req, res) => {
    
    try {
        const portalSession = await stripe.billingPortal.sessions.create({
            customer: req.params.customerId,
            return_url: 'http://localhost:3000/shop'
        });
        
        return res.redirect(portalSession.url);

    } catch (err) {
        console.log('GET CUSTOMERS/ : ', err)
        return res.redirect('/');
    }



});

app.get('/auth/register', (req, res) => {
    return res.render('register');
});

app.post('/auth/register', async (req, res) => {
    const {username, email, password} = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    // console.log("Database <- :", username, email, hashedPassword);
    if (await checkIfUserExistsByEmailOrUsername(email, username)) {
        console.log('user already exists');
        return res.render('login');
    }



    await createUser(username, email, hashedPassword);
    const customer = await createCustomer(username, email);
    if (customer) {
        console.log(customer);
        setCustomerId(customer.id, email);
    }
    return res.redirect('/auth/login');
});

app.get('/auth/login', (req, res) => {
    return res.render('login');
});

app.post('/auth/login', async (req, res) => {
    const {email, username, password} = req.body;

    const user = await checkIfUserExistsByEmailOrUsername(email, username);

    if (!user) {
        return res.render('login');
    }

    const hashP = await getHashedPasswordByEmail(email);
    const isMatch = await bcrypt.compare(password, hashP);

    if (!isMatch) {
        return res.render('login');
    }

    const token = jwt.sign(
        { id: user.id, email: user.email },
        "AAAA",
        {expiresIn: '1d'}
    );
    
    console.log(token);

    res.cookie('token', token, {maxAge: 24 * 60 * 60 * 1000, httpOnly: true, sameSite: "strict"});

    return res.redirect('/shop');

});

app.get('/logout', (req, res) => {
    res.clearCookie('token');
    return res.redirect('/');
});

app.get('/debug/customer', async (req, res) => {
    
    try {
        const token = await jwt.decode(req.cookies.token);

        const customerId = await getCustomerId(token.email);
        const customer = await stripe.customers.retrieve(customerId);

        return res.send(customer);

    } catch (err) {

    }
    

    
});

app.get('/debug/customer/update', async (req, res) => {
        try {
        const token = await jwt.decode(req.cookies.token);

        const customerId = await getCustomerId(token.email);
        
        await stripe.customers.update(customerId, {metadata: {}});

        const customer = await stripe.customers.retrieve(customerId);

        return res.send(customer);

    } catch (err) {

    }
}) 


app.listen(3000, () => console.log('Server started on port 3000'));