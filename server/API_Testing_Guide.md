# 🚀 Backend API Testing Guide (Postman)

This guide provides a minimal, sequence-driven set of APIs to test the core business logic of the ecommerce backend.

---

## 🔐 Authentication & Authorization Handling

### How to use JWT in Postman:
1. **Login/Signup**: After a successful login or registration, the server returns a `token` in the JSON response and sets a `token` cookie.
2. **Authorize Requests**:
   * Copy the `token` value from the login response.
   * In Postman, go to the **Auth** tab of your request.
   * Select **Bearer Token**.
   * Paste the token into the **Token** field.
   * *Alternatively*, if your Postman environment supports cookies, it will be handled automatically.

---

## 🛠️ Step-by-Step Test Flow

### 1. Authentication Flow
#### **A. User Signup**
*   **Method**: `POST`
*   **URL**: `{{BASE_URL}}/api/v1/auth/register`
*   **Body (JSON)**:
    ```json
    {
        "name": "John Doe",
        "email": "john@example.com",
        "password": "password123"
    }
    ```
*   **Error Case**: Try registering with an existing email (Expected: `400 Bad Request` - "User already exists").

#### **B. User Login**
*   **Method**: `POST`
*   **URL**: `{{BASE_URL}}/api/v1/auth/login`
*   **Body (JSON)**:
    ```json
    {
        "email": "john@example.com",
        "password": "password123"
    }
    ```
*   **Error Case**: Incorrect password (Expected: `401 Unauthorized` - "Invalid email or password").

---

### 2. Product Discovery Flow
#### **A. Get All Products**
*   **Method**: `GET`
*   **URL**: `{{BASE_URL}}/api/v1/products`
*   **Note**: Supports query params: `?keyword=apple&page=1`.

#### **B. Get Single Product Details**
*   **Method**: `GET`
*   **URL**: `{{BASE_URL}}/api/v1/product/:productId`

---

### 3. Shopping Cart Flow
#### **A. Add to Cart**
*   **Method**: `POST`
*   **URL**: `{{BASE_URL}}/api/v1/cart`
*   **Headers**: `Authorization: Bearer {{TOKEN}}`
*   **Body (JSON)**:
    ```json
    {
        "productId": "PRODUCT_ID_HERE",
        "quantity": 2
    }
    ```

#### **B. View Cart**
*   **Method**: `GET`
*   **URL**: `{{BASE_URL}}/api/v1/cart`
*   **Headers**: `Authorization: Bearer {{TOKEN}}`

#### **C. Remove Item from Cart**
*   **Method**: `DELETE`
*   **URL**: `{{BASE_URL}}/api/v1/cart/:productId`
*   **Headers**: `Authorization: Bearer {{TOKEN}}`

---

### 4. Wishlist Flow
#### **A. Add to Wishlist**
*   **Method**: `POST`
*   **URL**: `{{BASE_URL}}/api/v1/wishlist`
*   **Headers**: `Authorization: Bearer {{TOKEN}}`
*   **Body (JSON)**:
    ```json
    {
        "productId": "PRODUCT_ID_HERE"
    }
    ```

---

### 5. Checkout & Payment Flow
#### **A. Apply Coupon**
*   **Method**: `POST`
*   **URL**: `{{BASE_URL}}/api/v1/apply-coupon`
*   **Headers**: `Authorization: Bearer {{TOKEN}}`
*   **Body (JSON)**:
    ```json
    {
        "code": "WELCOME10",
        "cartTotal": 1000
    }
    ```

#### **B. Create Payment Order**
*   **Method**: `POST`
*   **URL**: `{{BASE_URL}}/api/v1/payment/order`
*   **Headers**: `Authorization: Bearer {{TOKEN}}`
*   **Body (JSON)**:
    ```json
    {
        "amount": 900,
        "orderItems": [
            { "product": "ID", "quantity": 1 }
        ],
        "couponCode": "WELCOME10"
    }
    ```

#### **C. Verify Payment & Place Order**
*   **Method**: `POST`
*   **URL**: `{{BASE_URL}}/api/v1/payment/verify`
*   **Headers**: `Authorization: Bearer {{TOKEN}}`
*   **Body (JSON)**:
    ```json
    {
        "orderData": {
            "shippingInfo": {
                "address": "123 Street",
                "city": "Mumbai",
                "state": "MH",
                "country": "India",
                "pinCode": "400001",
                "phoneNo": "9876543210"
            },
            "orderItems": [...],
            "itemsPrice": 1000,
            "taxPrice": 0,
            "shippingPrice": 50,
            "totalPrice": 1050
        },
        "razorpay_order_id": "order_ID_from_previous_step",
        "razorpay_payment_id": "pay_ID_from_razorpay",
        "razorpay_signature": "signature_from_razorpay"
    }
    ```
*   **Error Case**: Invalid signature (Expected: `400 Bad Request` - "Payment verification failed").

---

### 6. Order Management Flow
#### **A. View My Orders**
*   **Method**: `GET`
*   **URL**: `{{BASE_URL}}/api/v1/orders/me`
*   **Headers**: `Authorization: Bearer {{TOKEN}}`

---

### 7. Rating & Review (Cashback) Flow
#### **A. Submit Review with Video**
*   **Method**: `POST`
*   **URL**: `{{BASE_URL}}/api/v1/review/new`
*   **Headers**: `Authorization: Bearer {{TOKEN}}`
*   **Body (form-data)**:
    *   `rating`: `5`
    *   `comment`: `Amazing product!`
    *   `orderId`: `YOUR_ORDER_ID`
    *   `upiId`: `user@upi`
    *   `media`: `[Select Video File]`

#### **B. Admin Approve Review**
*   **Method**: `PATCH`
*   **URL**: `{{BASE_URL}}/api/v1/admin/reviews/:reviewId/approve`
*   **Headers**: `Authorization: Bearer {{ADMIN_TOKEN}}`
*   **Error Case**: Accessing with a non-admin token (Expected: `403 Forbidden`).

---

### 8. Product Rating Flow
#### **A. Quick Rating (Star only)**
*   **Method**: `POST`
*   **URL**: `{{BASE_URL}}/api/v1/ratings`
*   **Headers**: `Authorization: Bearer {{TOKEN}}`
*   **Body (JSON)**:
    ```json
    {
        "productId": "ID",
        "rating": 4,
        "reviewText": "Good quality"
    }
    ```
