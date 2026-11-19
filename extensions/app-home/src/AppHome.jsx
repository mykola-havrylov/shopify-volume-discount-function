/*
 * App Home page rendered by Shopify in the admin (admin.app.home.render).
 */
import { render } from "preact";

export default async () => {
  render(<App />, document.body);
};

function App() {
  return (
    <s-page heading={shopify.i18n.translate("heading")}>
      <s-section>
        <s-paragraph>{shopify.i18n.translate("intro")}</s-paragraph>
      </s-section>
    </s-page>
  );
}
