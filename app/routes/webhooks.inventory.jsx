import { authenticate } from "../shopify.server";
import db from "../db.server";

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
    m.node.namespace.includes("custom")
);

const threshold = thresholdField
  ? parseInt(thresholdField.node.value)
  : 5;

console.log("🚀 FINAL Threshold:", threshold);

  if (stock < threshold) {
    await db.lowStock.upsert({
      where: { productId },
      update: {
        stock,
        title,
        variant: variantTitle,
        image,
      },
      create: {
        productId,
        stock,
        title,
        variant: variantTitle,
        image,
        shop,
      },
    });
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