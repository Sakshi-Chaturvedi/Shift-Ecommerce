import crypto from 'crypto';
import fetch from 'node-fetch';

const WEBHOOK_URL = 'http://localhost:4000/api/v1/payment/cashfree/webhook';
const SECRET_KEY = process.env.CASHFREE_SECRET_KEY; // Replace with actual for real test

const payload = {
    "data": {
        "order": {
            "order_id": "test_order_123",
            "order_amount": 100.00,
            "order_currency": "INR"
        },
        "payment": {
            "cf_payment_id": 123456789,
            "payment_status": "SUCCESS",
            "payment_amount": 100.00
        },
        "customer_details": {
            "customer_name": "John Doe",
            "customer_id": "user_id_123",
            "customer_email": "john@example.com",
            "customer_phone": "9999999999"
        }
    },
    "event_time": "2023-08-01T12:00:00+05:30",
    "type": "PAYMENT_SUCCESS_WEBHOOK",
    "event_type": "ORDER_PAID"
};

const rawBody = JSON.stringify(payload);
const timestamp = Date.now().toString();
const data = timestamp + rawBody;
const signature = crypto
    .createHmac('sha256', SECRET_KEY)
    .update(data)
    .digest('base64');

console.log('Simulating Webhook call...');
console.log('URL:', WEBHOOK_URL);
console.log('Headers:', {
    'x-webhook-signature': signature,
    'x-webhook-timestamp': timestamp,
    'Content-Type': 'application/json'
});

// Note: To actually run this, the server MUST be running and the SECRET_KEY must match.
// Since I can't guarantee the environment, I'll provide this as a proof of concept.
async function testWebhook() {
    try {
        const response = await fetch(WEBHOOK_URL, {
            method: 'POST',
            headers: {
                'x-webhook-signature': signature,
                'x-webhook-timestamp': timestamp,
                'Content-Type': 'application/json'
            },
            body: rawBody
        });
        const result = await response.text();
        console.log('Response Status:', response.status);
        console.log('Response Body:', result);
    } catch (error) {
        console.error('Error:', error.message);
    }
}

testWebhook(); // Uncomment to run locally if server is up
