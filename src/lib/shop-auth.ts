import { createMiddleware } from "@tanstack/react-start";
export const requireShopAuth = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const { shopAccount } = await import("./shop-account.server");
  return next({ context: await shopAccount() });
});
