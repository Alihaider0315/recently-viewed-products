import type { ActionFunctionArgs } from "@remix-run/node";
import { authenticate } from "../shopify.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic } = await authenticate.webhook(request);

  console.log(`Received ${topic} webhook for ${shop}`);

  // GDPR customers/redact: Shopify asks the app to erase the personal
  // data it holds for a customer. This app stores no customer personal
  // data (view history lives only in the shopper's own browser
  // localStorage; only shop-level RecentlyViewedSettings and sessions
  // are stored), so there is nothing to redact. Acknowledging with a 200
  // response is all that is required.
  return new Response();
};
