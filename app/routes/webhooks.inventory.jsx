import { authenticate } from "../shopify.server";

export const action = async ({ request }) => {
  const { topic, shop, payload } = await authenticate.webhook(request);

  console.log(`📦 ${topic} webhook for ${shop}`);

  const available = payload.available;

  if (available < 5) {
    console.log("⚠️ LOW STOCK ALERT:", {
      id: payload.inventory_item_id,
      stock: available,
    });
  }

  return new Response();
};