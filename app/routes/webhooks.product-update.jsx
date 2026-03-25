import { authenticate } from "../shopify.server";
import db from "../db.server";

export const action = async ({ request }) => {
  const { payload, admin } = await authenticate.webhook(request);

  const productId = payload.id;

  console.log("🧠 PRODUCT UPDATE:", productId);

  // 🔥 product fetch karo
  const res = await admin.graphql(`
    query getProduct($id: ID!) {
      product(id: $id) {
        variants(first: 10) {
          edges {
            node {
              id
              inventoryItem {
                id
                inventoryLevels(first: 1) {
                  edges {
                    node {
                      available
                    }
                  }
                }
              }
            }
          }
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
  `, {
    variables: {
      id: `gid://shopify/Product/${productId}`,
    },
  });

  const json = await res.json();
  const product = json?.data?.product;

  const metafields = product?.metafields?.edges || [];

const thresholdField = metafields.find(
  (m) =>
    m.node.key === "low_stock_threshold" &&
    m.node.namespace === "app--337203855361--custom"
);

const threshold = thresholdField?.node?.value
  ? parseInt(thresholdField.node.value)
  : 5;

  for (const v of product.variants.edges) {
    const variant = v.node;

    const stock =
      variant.inventoryItem.inventoryLevels.edges[0]?.node
        ?.available || 0;

    const vId = variant.id;

    if (stock < threshold) {
      await db.lowStock.upsert({
        where: { productId: vId },
        update: { stock },
        create: {
          productId: vId,
          stock,
        },
      });
    } else {
      await db.lowStock.deleteMany({
        where: { productId: vId },
      });
    }
  }

  return new Response();
};