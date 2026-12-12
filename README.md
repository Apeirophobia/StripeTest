<h1>Stripe Testout</h1>

This project is for learning Stripe API.

<h2>Project setup</h2>

Command Prompt in /StripeTest directory run: 
npm i

Create an .env file using .env.example as an example.

To get Stripe secret key register at stripe.com and create a secret key.

Create a PostgreSQL database 
with follwing tables:
- products: name, unit_amount, id
- users: username, email, password

<h2>To run the project</h2>

Command prompt in /StripeTest directory run:
node index.js

<h2>Screenshots of the project</h2>

<img source="productCatalog.PNG"/>
<img source="stripeCheckoutSession.PNG"/>
<img source="successfulCheckout.PNG"/>
<img source="stripeCustomerPortal.PNG"/>
