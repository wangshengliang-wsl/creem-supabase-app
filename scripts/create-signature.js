import * as crypto from "crypto";

function generateSignature(payload, secret) {
  const computedSignature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return computedSignature;
}

const payload = {
  "id": "evt_42FylXIKDmr2LEEiV84Q3b",
  "eventType": "checkout.completed",
  "created_at": 1763277570029,
  "object": {
    "id": "ch_64S0JgHoABsGEhRdqb8UYJ",
    "object": "checkout",
    "request_id": "req_1763277509791_52183513",
    "order": {
      "object": "order",
      "id": "ord_5Xq6Uc0xdmcDgoJBu5GW3v",
      "customer": "cust_4d7uKgCk3vpEch1pcG7tht",
      "product": "prod_1HIs6NA3cea1ajFAbnIenB",
      "amount": 2000,
      "currency": "USD",
      "sub_total": 2000,
      "tax_amount": 0,
      "amount_due": 2000,
      "amount_paid": 2000,
      "status": "paid",
      "type": "recurring",
      "transaction": "tran_1Q1bZsE4cWUT6q8QTOQ5nu",
      "created_at": "2025-11-16T07:18:39.047Z",
      "updated_at": "2025-11-16T07:18:39.047Z",
      "mode": "test"
    },
    "product": {
      "id": "prod_1HIs6NA3cea1ajFAbnIenB",
      "object": "product",
      "name": "Subscription Test",
      "description": "Subscription Test 111",
      "image_url": "https://nucn5fajkcc6sgrd.public.blob.vercel-storage.com/lou-ll-maids-take-off-shoes-40-xOP74foDFkZrraG1JLMY5e32XofDCD.jpg",
      "price": 2000,
      "currency": "USD",
      "billing_type": "recurring",
      "billing_period": "every-month",
      "status": "active",
      "tax_mode": "exclusive",
      "tax_category": "saas",
      "default_success_url": "http://localhost:3000/payment/success",
      "created_at": "2025-11-16T03:18:16.922Z",
      "updated_at": "2025-11-16T03:18:16.922Z",
      "mode": "test"
    },
    "units": 1,
    "success_url": "http://localhost:3000/payment/success",
    "customer": {
      "id": "cust_4d7uKgCk3vpEch1pcG7tht",
      "object": "customer",
      "email": "wsl1710642275@gmail.com",
      "name": "王声亮",
      "country": "CN",
      "created_at": "2025-11-16T03:21:05.309Z",
      "updated_at": "2025-11-16T03:21:05.309Z",
      "mode": "test"
    },
    "subscription": {
      "id": "sub_3Jd6Xiu7rywx0q3qUr021L",
      "object": "subscription",
      "product": "prod_1HIs6NA3cea1ajFAbnIenB",
      "customer": "cust_4d7uKgCk3vpEch1pcG7tht",
      "collection_method": "charge_automatically",
      "status": "active",
      "current_period_start_date": "2025-11-16T07:19:18.000Z",
      "current_period_end_date": "2025-12-16T07:19:18.000Z",
      "canceled_at": null,
      "created_at": "2025-11-16T07:19:23.249Z",
      "updated_at": "2025-11-16T07:19:26.705Z",
      "metadata": {
        "user_id": "52183513-db7a-4f0e-8e10-e007797e04b7",
        "user_email": "wsl1710642275@gmail.com"
      },
      "mode": "test"
    },
    "status": "completed",
    "metadata": {
      "user_id": "52183513-db7a-4f0e-8e10-e007797e04b7",
      "user_email": "wsl1710642275@gmail.com"
    },
    "mode": "test"
  }
}
const secret = 'whsec_Lxa88JmPs2NHtE8p9GvGy';

const payloadString = JSON.stringify(payload, null, 2);
const response = generateSignature(payloadString, secret);

console.log(response);
