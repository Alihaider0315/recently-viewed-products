import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { Form, useActionData, useLoaderData } from "@remix-run/react";
import {
  Page, Layout, Card, BlockStack, Text, TextField, Button, Banner, Checkbox, List,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { useState } from "react";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

const DEFAULTS = {
  heading: "Recently viewed",
  maxItems: 6,
  showPrice: true,
  showVendor: false,
  showAddToCart: true,
  showClearButton: true,
  accentColor: "#008060",
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const saved = await prisma.recentlyViewedSettings.findUnique({
    where: { shop: session.shop },
  });
  return json({ settings: saved ?? { shop: session.shop, ...DEFAULTS } });
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const form = await request.formData();
  const on = (name: string) => form.get(name) === "on";

  const heading = String(form.get("heading") || "").trim();
  if (!heading || heading.length > 80) {
    return json(
      { ok: false, message: "Heading must be 1–80 characters." },
      { status: 400 },
    );
  }
  const accentColor = String(form.get("accentColor") || "").trim();
  if (!/^#[0-9a-fA-F]{6}$/.test(accentColor)) {
    return json(
      { ok: false, message: "Accent color must be a hex color like #008060." },
      { status: 400 },
    );
  }
  const maxItems = parseInt(String(form.get("maxItems") || "6"), 10);
  if (Number.isNaN(maxItems) || maxItems < 1 || maxItems > 12) {
    return json(
      { ok: false, message: "Max products must be between 1 and 12." },
      { status: 400 },
    );
  }

  const data = {
    heading,
    maxItems,
    showPrice: on("showPrice"),
    showVendor: on("showVendor"),
    showAddToCart: on("showAddToCart"),
    showClearButton: on("showClearButton"),
    accentColor,
  };
  await prisma.recentlyViewedSettings.upsert({
    where: { shop: session.shop },
    create: { shop: session.shop, ...data },
    update: data,
  });
  return json({ ok: true, message: "Recently viewed settings saved." });
};

export default function RecentlyViewedPage() {
  const { settings } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  const [heading, setHeading] = useState(settings.heading);
  const [accentColor, setAccentColor] = useState(settings.accentColor);
  const [maxItems, setMaxItems] = useState(String(settings.maxItems));
  const [toggles, setToggles] = useState({
    showPrice: settings.showPrice,
    showVendor: settings.showVendor,
    showAddToCart: settings.showAddToCart,
    showClearButton: settings.showClearButton,
  });
  const toggle =
    (key: keyof typeof toggles) =>
    (checked: boolean) =>
      setToggles((g) => ({ ...g, [key]: checked }));

  return (
    <Page>
      <TitleBar title="Recently viewed settings" />
      <Layout>
        <Layout.Section>
          <BlockStack gap="400">
            {result && (
              <Banner tone={result.ok ? "success" : "critical"}>{result.message}</Banner>
            )}
            <Card>
              <BlockStack gap="300">
                <Text as="h2" variant="headingMd">Default display settings</Text>
                <Text as="p" tone="subdued">
                  These are your saved defaults. In the theme editor you can still
                  change them per block — the block settings always win on the
                  storefront.
                </Text>
                <Form method="post">
                  <BlockStack gap="300">
                    <TextField label="Heading" value={heading} onChange={setHeading} name="heading" autoComplete="off" />
                    <TextField label="Max products shown (1–12)" type="number" value={maxItems} onChange={setMaxItems} name="maxItems" />
                    <Checkbox label="Show price" name="showPrice" value="on" checked={toggles.showPrice} onChange={toggle("showPrice")} />
                    <Checkbox label="Show vendor / brand" name="showVendor" value="on" checked={toggles.showVendor} onChange={toggle("showVendor")} />
                    <Checkbox label="Show quick Add to cart button" name="showAddToCart" value="on" checked={toggles.showAddToCart} onChange={toggle("showAddToCart")} />
                    <Checkbox label="Show Clear button (lets shoppers clear their history)" name="showClearButton" value="on" checked={toggles.showClearButton} onChange={toggle("showClearButton")} />
                    <TextField label="Accent color (hex)" value={accentColor} onChange={setAccentColor} name="accentColor" placeholder="#008060" autoComplete="off" />
                    <Button submit variant="primary">Save settings</Button>
                  </BlockStack>
                </Form>
              </BlockStack>
            </Card>
            <Card>
              <BlockStack gap="300">
                <Text as="h2" variant="headingMd">How to add it to your store</Text>
                <List type="number">
                  <List.Item>Go to <b>Online Store → Themes → Customize</b>.</List.Item>
                  <List.Item>Open a <b>Product</b> template (or Home / Cart).</List.Item>
                  <List.Item>Click <b>Add block</b> and choose <b>Recently Viewed Products</b>.</List.Item>
                  <List.Item>Use the block settings to change the heading, how many products to show and the accent color, then save.</List.Item>
                </List>
                <Text as="p" tone="subdued">
                  Shoppers see the products they already looked at — with a quick
                  Add to cart — so they come back and finish the purchase instead
                  of forgetting the product. View history is stored only in the
                  shopper's own browser (localStorage): no cookies, no tracking,
                  no personal data leaves the store.
                </Text>
              </BlockStack>
            </Card>
          </BlockStack>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
