# 🚀 Stock Pulse – Shopify Low Stock Alert App

Stock Pulse is a **Shopify app** that monitors product inventory in real-time and sends **automated low-stock email alerts** to store owners.

Built using modern Shopify stack with **React Router, Prisma, Webhooks, and Resend Email API**.

---

## ✨ Features

- 📦 Real-time Inventory Tracking (Shopify Webhooks)
- ⚠️ Low Stock Detection using dynamic metafields
- 📧 Automated Email Alerts (Resend integration)
- 🔁 Duplicate Email Prevention (cooldown logic)
- 🧠 Metafield-based Threshold System
- ⚡ Fast & Scalable Backend (Node + Prisma)
- 🖥️ Live Admin Dashboard (Shopify Polaris UI)

---

## 🛠️ Tech Stack

- **Frontend:** React Router + Shopify Polaris  
- **Backend:** Node.js (Shopify App Framework)  
- **Database:** Prisma (SQLite)  
- **API:** Shopify Admin GraphQL API  
- **Webhooks:** inventory_levels/update, products/update  
- **Email Service:** Resend  

---

## 🧠 How It Works

1. Shopify triggers webhooks when:
   - Inventory changes  
   - Product or metafield updates  

2. App fetches:
   - Variant stock  
   - Product metafield (`low_stock_threshold`)  

3. Logic:
   - If `stock < threshold` → Save in DB + Send Email  
   - Else → Remove from alerts  

4. UI:
   - Displays all low-stock products in dashboard  

---

## ⚙️ Setup & Installation

### 1. Clone Repository
```bash
git clone https://github.com/Arshad111777/Stock-Pulse.git
cd Stock-Pulse

2. Install Dependencies
npm install
3. Setup Environment Variables

Create .env file:

RESEND_API_KEY=your_resend_api_key
4. Run Locally
shopify app dev
📧 Email Alerts (Resend)
Sends email when stock goes below threshold
Prevents spam using cooldown logic
Supports dynamic store owner email

Example:

⚠️ Low Stock Alert

Product: Test Product  
Variant: Default  
Stock: 3
🗄️ Database Schema
model LowStock {
  id        String   @id @default(cuid())
  productId String   @unique
  title     String
  variant   String
  image     String
  stock     Int
  shop      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
🔌 Webhooks Configuration
[[webhooks.subscriptions]]
topics = ["inventory_levels/update"]
uri = "/webhooks/inventory"

[[webhooks.subscriptions]]
topics = ["products/update"]
uri = "/webhooks/product-update"
🧪 Testing
Change product stock in Shopify admin
Update metafield threshold
Verify:
DB updates (Prisma Studio)
UI updates
Email received
🚀 Deployment
npm run build

Then deploy using:

Shopify CLI
Google Cloud Run / Fly.io / Render
📸 Preview
Real-time low stock dashboard
Email alert system
Shopify embedded app UI
🧑‍💻 Author

Arshad Ali
Frontend Developer | Shopify App Developer

💡 Future Improvements
📊 Analytics dashboard
📱 SMS alerts
🔔 Push notifications
📦 Multi-location inventory support
⭐ Contribution

Feel free to fork, improve, and contribute 🚀

## 📄 License
This project is licensed under the MIT License.

