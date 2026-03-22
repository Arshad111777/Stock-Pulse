import { authenticate } from "../shopify.server";
import { addLowStockItem } from "../utils/store";

export const action = async ({ request })=>{
  const { payload } = await authenticate.webhook(request);

  const available = payload.available;
  
  if (available < 5) {
    const item = {
      id: payload.inventory_item_id,
      stock: available
    };
    addLowStockItem(item);
    console.log("⚠️ SAVED:", item);
  }
  return new Response();
}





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