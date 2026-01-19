import {
  extend,
  BlockStack,
  Heading,
  Text,
  Button,
  CalloutBanner,
} from "@shopify/post-purchase-ui-extensions";

// Hardcoded message 
const CUSTOM_MESSAGE = "You'll receive a discount on your next purchase!";

// Determines if post-purchase page should show
extend("Checkout::PostPurchase::ShouldRender", async ({ storage }) => {
  await storage.update({ shouldRender: true });
  return { render: true };
});

// Main UI that shows after checkout
extend("Checkout::PostPurchase::Render", (root, { storage, done }) => {
  const container = root.createComponent(BlockStack, { spacing: "loose" });

  // Thank you banner
  const banner = root.createComponent(CalloutBanner, { title: "Thank you for your order!" });
  container.appendChild(banner);

  // Order confirmed heading
  const heading = root.createComponent(Heading, { level: 1 }, "Order Confirmed!");
  container.appendChild(heading);

  // Custom message section
  const messageBlock = root.createComponent(BlockStack, { spacing: "tight" });
  messageBlock.appendChild(root.createComponent(Heading, { level: 2 }, "A message from us:"));
  messageBlock.appendChild(root.createComponent(Text, {}, CUSTOM_MESSAGE));
  container.appendChild(messageBlock);

  // Next steps section
  const nextSteps = root.createComponent(BlockStack, { spacing: "tight" });
  nextSteps.appendChild(root.createComponent(Heading, { level: 3 }, "What happens next?"));
  nextSteps.appendChild(root.createComponent(Text, {}, "✉️ Check your email for order confirmation"));
  nextSteps.appendChild(root.createComponent(Text, {}, "📦 We'll send tracking info when your order ships"));
  nextSteps.appendChild(root.createComponent(Text, {}, "❓ Questions? Contact our support team"));
  container.appendChild(nextSteps);

  // Continue button
  const button = root.createComponent(Button, { submit: true, onPress: () => done() }, "Continue Shopping");
  container.appendChild(button);

  root.appendChild(container);
});
