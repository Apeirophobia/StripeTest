const {getProductById} = require('./productsService.js');

function ConvertDataToJSON(data) {

    try {

        // console.log(data);

        let currency = data.currency;
        let name = data.name;
        let unit_amount = data.unit_amount;

        let newObject = `{"price_data": {"currency": "${currency}","product_data": {"name": "${name}"},"unit_amount": ${unit_amount}},"quantity": 1}`

        let newJSONObject = JSON.parse(newObject);

        // console.log(newJSONObject);

        return newJSONObject;

    } catch (err) {
        console.log("jsonObjectService: ", err);
    }
    
    return;
}

module.exports = 
{
    ConvertDataToJSON
}