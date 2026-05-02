# 🛒 Complete Backend Feature Documentation

This document provides a detailed and structured overview of all the implemented features in the Node.js + Express + MongoDB ecommerce backend project.

---

## 1. 🔐 Authentication & Authorization
* **User Registration (Signup)**: Secure user creation with encrypted credentials.
* **User Login**: Session initiation returning secure tokens.
* **User Logout**: Securely terminating active sessions.
* **JWT Handling**: Token-based security and authorization using JSON Web Tokens.
* **Role-based Access Control**: Specific routes protected exclusively for Admin access (e.g., product creation, order controls).
* **Protected Routes**: Middleware enforcement ensuring routes are only accessible to authenticated users.

---

## 2. 🛍️ Product Management
* **Product Listing**: Fetching all available catalog items with performance pagination.
* **Single Product Details**: Retrieving rich data for a single product using its unique ID.
* **Advanced Text Search**: Users can search for products quickly utilizing MongoDB text indexing (Brand, Name).
* **Product Filtering & Sorting**: Database indexing ensures performant querying by Price, Category, and latest additions.

---

## 3. 🛒 Cart System
* **Add to Cart**: Authenticated users can securely add products to their active session basket.
* **Retrieve Cart (View)**: Pulls all current contents and quantities nested within a user's cart.
* **Remove Individual Item**: Granular control to remove a specific product from the cart via item ID.
* **Clear Cart**: Instantly dump the entire contents of the cart (Used post-checkout).

---

## 4. ❤️ Wishlist System
* **Add to Wishlist**: Securely append products to a user's favorite list.
* **Remove from Wishlist**: Granular removal of an item from the wishlist.
* **View Wishlist**: Retrieve the complete compilation of all favorited items.
* **Quick Status Check**: Instantly verify if a specific item is already wishlisted using O(log N) indexed queries.

---

## 5. 🎟️ Coupon System
* **Create Coupon (Admin)**: Backend allows admins to generate custom promo codes.
* **List Coupons (Admin)**: Granular view of all existing active and inactive coupons.
* **Toggle Coupon Status (Admin)**: Dynamic flipping of a coupon's active validity state without deleting it.
* **Apply/Validate Coupon (User)**: Users can apply codes that are strictly verified at checkout for expiration dates, limits, and dynamic discount calculations.

---

## 6. 📦 Order Management
* **View Order History**: Users can fetch all of their historical, chronological placed orders.
* **Single Order Details**: Fetch granular details payload regarding a single specific order entry.
* **Order Status Updating (Admin)**: Control over shifting order states (e.g., Pending, Processing, Shipped, Delivered).
* **Order Global Retrieval (Admin)**: Admins can seamlessly pull down the entire system's history of transactions.

---

## 7. 💳 Payment System
* **Payment Abstraction Layer**: Designed to support multi-provider orchestration (e.g., Razorpay, Cashfree).
* **Order Payment Generation**: Dynamically creates secure provider payment gateways linked securely to order specifics.
* **Strict Payment Verification**: Server-side cross-referencing and verification utilizing Provider payload matching to intercept spoofed/fraudulent payment hooks.
* **Automated Order Processing**: Auto-moves order states upon successful verified payment execution.
* **Public Key Retrival**: Automatically feeds frontend SDKs the correct secure public keys needed for rendering the Payment UI.

---

## 8. 🎥 Cashback System
* **Video/Image Upload Layer**: Backend routes capable of ingesting media uploads directly strictly mapped to user reviews.
* **Cashback Admin Dashboard Logic (Approval Engine)**: Specific Admin routes dedicated to checking Pending reviews.
* **State Management**: Review payloads contain specific internal identifiers related to processing, including Custom `upiId`, generic `cashbackAmount`, `isCashbackSent` trackers, and `approvedAt` timestamps.
* **Review States**: Strict tracking of `pending`, `approved`, or `rejected` review video states.

---

## 9. ⭐ Rating & Review System
* **Granular Ratings Submission**: Protected route that allows users to independently rate products (Upsert functionality to create or update existing ratings to avoid duplicates).
* **Product Rating Retrieval**: Access isolated lists of aggregated ratings for dedicated elements.
* **Rating Summaries**: Calculation handlers returning aggregated averages and total metadata for frontend star rendering.
* **Rich Review Posting**: Users can construct fully-fledged reviews containing text, star ratings, metadata, and uploaded media attachments payload.
* **Review Retrieval**: Pull a chronological pipeline of all mapped user reviews for specific products.

---

## 10. 👑 Admin Features
* **Global User Base Overview**: Fetch and monitor all registered accounts within the ecosystem.
* **Complete Product Lifecycle Management**: CRUD (Create, Read, Update, Delete) rights over all shop items.
* **Order Management Control Tower**: Global tracking and delivery status mutations.
* **Digital Coupon Master Control**: Creation and runtime activation tracking for all dynamic deals.
* **Media & Cashback Auditing**: Capabilities allowing admins to approve, moderate, and manually trigger payouts for ingested video reviews.

---

## 11. 🛡️ Security Features
* **Backend Database Truth Validation (Price Forgery Prevention)**: The backend ignores frontend-injected pricing upon checkout, securely recompiling dynamic cart total values based purely on backend database numbers and dynamically calculated valid coupons directly from MongoDB prior to creating the Payment Gateway hook.
* **Global API Rate Limiting**: Global DDOS protections paired dynamically to Upstash Redis.
* **Isolated Auth Limiting**: Separate, robust bruteforce protection placed specifically over `/login` and `/register` layers over Redis.
* **Helmet + CORS**: Standardized HTTP headers and Cross-Origin constraints initialized.
* **Query Sanitization**: Implementation of MongoDB query sanitization and HPP injection guards preventing payload exploits.
* **JWT Hardening**: Stateless authorization verification utilizing modern tokens.

---

## 12. ⚡ Performance & Scalability
* **Upstash Redis Caching Layer**: Critical elements (e.g., Product Lists) check Upstash Memory Clusters before dropping queries onto the persistent MongoDB hard drives, massively optimizing product list load times.
* **Smart Cache Invalidations**: The application features integrated logic ensuring that as items are mutated/deleted, stale keys are rapidly killed within the Redish `sMembers` lists.
* **Advanced Database compound Indexing (O(logN))**: Extensive configuration on MongoDB collections: 
  * Full Text Indexes across Products (Brand/Name bounds).
  * Compound Unique Indexes protecting duplication rules across Wishlists and Reviews.
  * Ascending/Descending indexes built automatically for category filtering, dynamic price sorting, and timeline mappings.
* **Graceful Cloud Failovers**: Explicit Redis connection logic cleanly defaults backend servers back into safe persistence execution states in environments dealing with severe latency or disconnections.

---

## 🎁 BONUS:

### 🌟 Key Strengths of the System
1. **Unbreakable Transaction Trust**: The backend demonstrates a heavily defensive mindset regarding price manipulation. Forging total prices from a hijacked frontend is structurally impossible due to the DB recalculation hook sitting atop the Payment Gateway initiator.
2. **Highly Performant architecture**: By pairing Upstash Redis memory blocks cleanly alongside natively indexed MongoDB databases, the system possesses the structural capability to scale rapidly against thousands of concurrent users browsing shop lists synchronously.
3. **Robust Media Integration Architecture**: Using Cloudinary abstractions and direct upload flows directly paired to review/cashback schemas prepares the system very cleanly for sophisticated user-generated review components.

### 🚀 Areas for Future Improvement
1. **Automated Cashback Processing**: While the system possesses `upiId` and approval hooks, integrating an automated API abstraction payout provider using Webhooks over top of the `isCashbackSent` triggers would completely automate backend review-to-payout pipelines.
2. **Database Sharding Readiness**: As product reviews and historical orders expand significantly, creating distinct microservices specifically bounding search logic (ElasticSearch) outside of the main application may ease MongoDB primary loads.
3. **Notification Service Worker**: Hooking dynamic email/push generation modules securely behind the Wishlist and Orders components so consumers are physically alerted when states are successfully changed via Admin interactions.
