import type { LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import {
  Page,
  Layout,
  Text,
  Card,
  Button,
  BlockStack,
  List,
  InlineStack,
  Badge,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const settings = await prisma.recentlyViewedSettings.findUnique({
    where: { shop: session.shop },
  });
  return json({ hasSettings: Boolean(settings) });
};

export default function Index() {
  const { hasSettings } = useLoaderData<typeof loader>();

  return (
    <Page>
      <TitleBar title="Recently Viewed Products" />
      <BlockStack gap="500">
        <Layout>
          <Layout.Section>
            <Card>
              <BlockStack gap="400">
                <BlockStack gap="200">
                  <InlineStack gap="200" blockAlign="center">
                    <Text as="h2" variant="headingMd">
                      Bring shoppers back to the products they already liked
                    </Text>
                    <Badge tone={hasSettings ? "success" : "attention"}>
                      {hasSettings ? "Settings saved" : "Using defaults"}
                    </Badge>
                  </InlineStack>
                  <Text variant="bodyMd" as="p">
                    Recently Viewed Products adds a block to your product,
                    home and cart pages that shows each shopper the products
                    they already looked at — with a quick Add to cart. No
                    cookies, no tracking: history lives only in the
                    shopper's own browser.
                  </Text>
                </BlockStack>
                <BlockStack gap="200">
                  <Text as="h3" variant="headingMd">
                    Quick start
                  </Text>
                  <List type="number">
                    <List.Item>
                      Review your default display settings on the Recently
                      viewed settings page.
                    </List.Item>
                    <List.Item>
                      Go to Online Store → Themes → Customize and open a
                      Product template.
                    </List.Item>
                    <List.Item>
                      Add the "Recently Viewed Products" block and save.
                    </List.Item>
                  </List>
                </BlockStack>
                <InlineStack gap="300">
                  <Button url="/app/recently-viewed" variant="primary">
                    Open recently viewed settings
                  </Button>
                </InlineStack>
              </BlockStack>
            </Card>
          </Layout.Section>
          <Layout.Section variant="oneThird">
            <Card>
              <BlockStack gap="200">
                <Text as="h2" variant="headingMd">
                  How it works
                </Text>
                <Text as="p" variant="bodyMd">
                  When a shopper opens a product page, the widget saves that
                  product's handle in the shopper's browser (localStorage,
                  max 20 products, newest first). Wherever the block is
                  placed, it fetches those products from Shopify's public
                  product pages and renders them as cards with image, price
                  and a quick Add to cart.
                </Text>
                <Text as="p" variant="bodyMd">
                  The block hides itself until the shopper has viewed at
                  least one product, and shoppers can clear their history
                  with one tap. Heading, product count and accent color can
                  be adjusted per block in the theme editor.
                </Text>
              </BlockStack>
            </Card>
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );
}
