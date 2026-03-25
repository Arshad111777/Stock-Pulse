import { authenticate } from "../shopify.server";
import db from "../db.server";
import { sendEmail } from "../utils/sendEmail";

export const action = async ({ request }) => {
  const { payload, shop, admin } = await authenticate.webhook(request);

  console.log("🔥 FULL PAYLOAD:", payload);

  const stock = payload.available;
  const inventoryItemId = payload.inventory_item_id;

  await new Promise(res => setTimeout(res, 500));

  // 🔥 STEP 1: inventoryItem → variant
  const res1 = await admin.graphql(`
    query getVariant($id: ID!) {
      inventoryItem(id: $id) {
        variant {
          id
          title
          product {
            title
            featuredImage {
              url
            }
metafields(first: 10) {
  edges {
    node {
      namespace
      key
      value
    }
  }
}
          }
        }
      }
    }
  `, {
    variables: {
      id: `gid://shopify/InventoryItem/${inventoryItemId}`,
    },
  });



  const json = await res1.json();

  const variant = json?.data?.inventoryItem?.variant;

  const productId = variant?.id || inventoryItemId.toString();
  const title = variant?.product?.title || "Unknown Product";
  const variantTitle = variant?.title || "";
  const image = variant?.product?.featuredImage?.url || "";
  const metafields = variant?.product?.metafields?.edges || [];

const thresholdField = metafields.find(
  (m) =>
    m.node.key === "low_stock_threshold" &&
    m.node.namespace === "app--337203855361--custom"
);

const threshold = thresholdField?.node?.value
  ? parseInt(thresholdField.node.value)
  : 5;

  console.log("📦 Webhook:", productId, title, variantTitle, stock, "Threshold:", threshold);

if (stock < threshold) {
  // 🔍 existing record check
  const existing = await db.lowStock.findUnique({
    where: { productId },
  });

  const now = new Date();
  let shouldSendEmail = false;

  if (!existing?.lastEmailSentAt) {
    shouldSendEmail = true;
  } else {
    const diff =
      (now - new Date(existing.lastEmailSentAt)) / 1000;

    if (diff > 3600) { // 1 hour
      shouldSendEmail = true;
    }
  }

  // 🔥 DB update
  await db.lowStock.upsert({
    where: { productId },
    update: {
      stock,
      title,
      variant: variantTitle,
      image,
      lastEmailSentAt: shouldSendEmail
        ? now
        : existing?.lastEmailSentAt,
    },
    create: {
      productId,
      stock,
      title,
      variant: variantTitle,
      image,
      shop,
      lastEmailSentAt: shouldSendEmail ? now : null,
    },
  });

  // 📧 EMAIL SEND
  if (shouldSendEmail) {
    const shopRes = await admin.graphql(`
      query {
        shop {
          email
        }
      }
    `);

    const shopJson = await shopRes.json();
    const storeEmail = shopJson?.data?.shop?.email;

    await sendEmail({
      to: storeEmail,
      subject: `⚠️ Low Stock: ${title}`,
      html: `
        <h2>Low Stock Alert 🚨</h2>
        <p><b>Product:</b> ${title}</p>
        <p><b>Variant:</b> ${variantTitle}</p>
        <p><b>Stock:</b> ${stock}</p>
      `,
    });
  }
} else {
    await db.lowStock.deleteMany({
      where: { productId },
    });
  }

  // console.log("🔥 Saved:", title, variantTitle, stock);

  return new Response();
};








// import { authenticate } from "../shopify.server";
// import db from "../db.server";

// export const action = async ({ request }) => {
//   const { payload, shop } = await authenticate.webhook(request);

//   const stock = payload.available;
//   const productId = payload.inventory_item_id.toString();

//   console.log("📦 Webhook:", productId, stock);

//   if (stock < 5) {
//     await db.lowStock.upsert({
//       where: { productId },
//       update: { stock },
//       create: {
//         productId,
//         stock,
//         shop,
//       },
//     });
//   } else {
//     await db.lowStock.deleteMany({
//       where: { productId },
//     });
//   }

//   return new Response();
// };



// * OldCodeBase without authentication and low stock saving

// import { authenticate } from "../shopify.server";
// import { addLowStock } from "../utils/store";

// export const action = async ({ request })=>{
//   const { payload } = await authenticate.webhook(request);

//   const available = payload.available;
  
//   if (available < 5) {
//     const item = {
//       id: payload.inventory_item_id,
//       stock: available
//     };
//     addLowStock(item);
//     console.log("⚠️ SAVED:", item);
//   }
//   return new Response();
// }





// * Old CodeBase

// export const action = async ({ request }) => {
//   const { topic, shop, payload } = await authenticate.webhook(request);

//   console.log(`📦 ${topic} webhook for ${shop}`);

//   const available = payload.available;

//   if (available < 5) {
//     console.log("⚠️ LOW STOCK ALERT:", {
//       id: payload.inventory_item_id,
//       stock: available,
//     });
//   }

//   return new Response();
// };