import { sendLowStockEmail } from "../utils/sendEmail";

export const loader = async () => {
  await sendLowStockEmail({
    title: "Test Product",
    variant: "Default",
    stock: 3,
  });

  return new Response("Email test done ✅");
};