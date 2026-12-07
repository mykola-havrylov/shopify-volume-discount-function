/*
 * Discount settings UI: edits the volume tiers, the collections and free shipping on the
 * discount details page and mirrors the saved configuration to an app-data metafield
 * that the product page block reads.
 */
import "@shopify/ui-extensions/preact";
import { render } from "preact";
import { useEffect, useMemo, useState } from "preact/hooks";
import type { VolumeDiscountConfig } from "../../../shared/config";
import {
  canAddTier,
  readStoredConfig,
  sortTiers,
  toConfig,
  toFieldErrors,
  toFormState,
  type CollectionItem,
  type FieldErrors,
  type FormState,
  type TierDraft,
} from "./form";

const CONFIG_NAMESPACE = "$app";
const CONFIG_KEY = "function-configuration";
const MIRROR_NAMESPACE = "volume_discount";
const MIRROR_KEY = "storefront_config";

const COLLECTIONS_QUERY = `#graphql
  query SettingsCollections($ids: [ID!]!) {
    nodes(ids: $ids) {
      ... on Collection {
        id
        title
      }
    }
  }
`;

const APP_INSTALLATION_QUERY = `#graphql
  query SettingsAppInstallation {
    currentAppInstallation {
      id
    }
  }
`;

const MIRROR_MUTATION = `#graphql
  mutation SettingsMirror($metafields: [MetafieldsSetInput!]!) {
    metafieldsSet(metafields: $metafields) {
      userErrors {
        field
        message
      }
    }
  }
`;

export default async () => {
  const stored = readStoredConfig(shopify.data.metafields, CONFIG_KEY);
  const collections = stored ? await loadCollections(stored.collectionIds) : [];
  render(<App initial={toFormState(stored, collections)} />, document.body);
};

async function loadCollections(ids: string[]): Promise<CollectionItem[]> {
  const result = await shopify.query<{
    nodes: (CollectionItem | Record<string, never> | null)[];
  }>(COLLECTIONS_QUERY, { variables: { ids } });
  return (result.data?.nodes ?? []).filter(
    (node): node is CollectionItem => !!node && "id" in node,
  );
}

async function saveMirror(config: VolumeDiscountConfig): Promise<void> {
  const installation = await shopify.query<{
    currentAppInstallation: { id: string };
  }>(APP_INSTALLATION_QUERY);
  const ownerId = installation.data?.currentAppInstallation.id;
  if (!ownerId) throw new Error(shopify.i18n.translate("errors.save"));

  const result = await shopify.query<{
    metafieldsSet: { userErrors: { message: string }[] };
  }>(MIRROR_MUTATION, {
    variables: {
      metafields: [
        {
          ownerId,
          namespace: MIRROR_NAMESPACE,
          key: MIRROR_KEY,
          type: "json",
          value: JSON.stringify(config),
        },
      ],
    },
  });
  const userError = result.data?.metafieldsSet.userErrors[0];
  if (result.errors?.length || !result.data || userError) {
    throw new Error(
      userError?.message ?? shopify.i18n.translate("errors.save"),
    );
  }
}

async function saveConfig(config: VolumeDiscountConfig): Promise<void> {
  const result = await shopify.applyMetafieldChange({
    type: "updateMetafield",
    namespace: CONFIG_NAMESPACE,
    key: CONFIG_KEY,
    value: JSON.stringify(config),
    valueType: "json",
  });
  if (result.type === "error") throw new Error(result.message);
  await saveMirror(config);
}

function syncDiscountClasses(freeShipping: boolean): void {
  const { discountClasses, updateDiscountClasses } = shopify.discounts;
  const wanted = freeShipping
    ? (["product", "shipping"] as const)
    : (["product"] as const);
  const current = discountClasses.value;
  const same =
    current.length === wanted.length &&
    wanted.every((value) => current.includes(value));
  if (!same) updateDiscountClasses([...wanted]);
}

function App({ initial }: { initial: FormState }) {
  const { i18n } = shopify;
  const [saved, setSaved] = useState(initial);
  const [state, setState] = useState(initial);
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    syncDiscountClasses(state.freeShipping);
  }, [state.freeShipping]);

  const serialized = useMemo(() => JSON.stringify(state), [state]);
  const savedSerialized = useMemo(() => JSON.stringify(saved), [saved]);

  const errorText = (field: string) =>
    errors[field] ? i18n.translate(`errors.${errors[field]}`) : undefined;

  const update = (patch: Partial<FormState>) =>
    setState((previous) => ({ ...previous, ...patch }));

  const updateTier = (index: number, patch: Partial<TierDraft>) =>
    update({
      tiers: state.tiers.map((tier, position) =>
        position === index ? { ...tier, ...patch } : tier,
      ),
    });

  const pickCollections = async () => {
    const selection = await shopify.resourcePicker({
      type: "collection",
      action: "select",
      multiple: true,
      selectionIds: state.collections.map(({ id }) => ({ id })),
    });
    if (selection) {
      update({
        collections: selection.map(({ id, title }) => ({ id, title })),
      });
    }
  };

  const submit = (event: { waitUntil?: (promise: Promise<void>) => void }) => {
    const next = { ...state, tiers: sortTiers(state.tiers) };
    const result = toConfig(next);
    setState(next);
    setErrors(toFieldErrors(result));

    if (!result.ok) {
      event.waitUntil?.(
        Promise.reject(new Error(i18n.translate("errors.invalid"))),
      );
      return;
    }
    event.waitUntil?.(saveConfig(result.config).then(() => setSaved(next)));
  };

  const reset = () => {
    setState(saved);
    setErrors({});
  };

  return (
    <s-function-settings onSubmit={submit} onReset={reset}>
      <s-box display="none">
        <s-text-field
          label={i18n.translate("form.state")}
          name="volumeDiscountState"
          value={serialized}
          defaultValue={savedSerialized}
        />
      </s-box>
      <s-stack gap="base">
        <s-section heading={i18n.translate("collections.heading")}>
          <s-stack gap="base">
            <s-paragraph>{i18n.translate("collections.help")}</s-paragraph>
            {errorText("collectionIds") ? (
              <s-banner tone="critical">{errorText("collectionIds")}</s-banner>
            ) : null}
            {state.collections.map((collection) => (
              <s-stack
                key={collection.id}
                direction="inline"
                alignItems="center"
                justifyContent="space-between"
              >
                <s-text>{collection.title}</s-text>
                <s-button
                  variant="tertiary"
                  icon="x-circle"
                  accessibilityLabel={i18n.translate("collections.remove", {
                    title: collection.title,
                  })}
                  onClick={() =>
                    update({
                      collections: state.collections.filter(
                        ({ id }) => id !== collection.id,
                      ),
                    })
                  }
                />
              </s-stack>
            ))}
            <s-button onClick={pickCollections}>
              {i18n.translate("collections.choose")}
            </s-button>
          </s-stack>
        </s-section>

        <s-section heading={i18n.translate("tiers.heading")}>
          <s-stack gap="base">
            <s-paragraph>{i18n.translate("tiers.help")}</s-paragraph>
            {errorText("tiers") ? (
              <s-banner tone="critical">{errorText("tiers")}</s-banner>
            ) : null}
            {state.tiers.map((tier, index) => (
              <s-stack
                key={index}
                direction="inline"
                gap="base"
                alignItems="end"
              >
                <s-number-field
                  label={i18n.translate("tiers.minQuantity", {
                    tier: index + 1,
                  })}
                  name={`tiers.${index}.minQuantity`}
                  value={tier.minQuantity}
                  min={2}
                  max={1000}
                  step={1}
                  inputMode="numeric"
                  suffix={i18n.translate("tiers.units")}
                  error={
                    errorText(`tiers.${index}.minQuantity`) ??
                    errorText(`tiers.${index}`)
                  }
                  onInput={(event) =>
                    updateTier(index, {
                      minQuantity: event.currentTarget.value,
                    })
                  }
                />
                <s-number-field
                  label={i18n.translate("tiers.percentage", {
                    tier: index + 1,
                  })}
                  name={`tiers.${index}.percentage`}
                  value={tier.percentage}
                  min={0.01}
                  max={100}
                  step={0.01}
                  inputMode="decimal"
                  suffix="%"
                  error={errorText(`tiers.${index}.percentage`)}
                  onInput={(event) =>
                    updateTier(index, { percentage: event.currentTarget.value })
                  }
                />
                <s-button
                  variant="tertiary"
                  icon="delete"
                  disabled={state.tiers.length === 1}
                  accessibilityLabel={i18n.translate("tiers.remove", {
                    tier: index + 1,
                  })}
                  onClick={() =>
                    update({
                      tiers: state.tiers.filter(
                        (_tier, position) => position !== index,
                      ),
                    })
                  }
                />
              </s-stack>
            ))}
            <s-stack direction="inline" gap="base">
              <s-button
                disabled={!canAddTier(state.tiers)}
                onClick={() =>
                  update({
                    tiers: [
                      ...state.tiers,
                      { minQuantity: "", percentage: "" },
                    ],
                  })
                }
              >
                {i18n.translate("tiers.add")}
              </s-button>
              <s-button
                variant="secondary"
                onClick={() => update({ tiers: sortTiers(state.tiers) })}
              >
                {i18n.translate("tiers.sort")}
              </s-button>
            </s-stack>
          </s-stack>
        </s-section>

        <s-section heading={i18n.translate("shipping.heading")}>
          <s-stack gap="base">
            <s-switch
              label={i18n.translate("shipping.enable")}
              details={i18n.translate("shipping.help")}
              checked={state.freeShipping}
              onChange={(event) =>
                update({ freeShipping: event.currentTarget.checked })
              }
            />
            {state.freeShipping ? (
              <s-select
                label={i18n.translate("shipping.fromTier")}
                name="freeShippingFromTier"
                value={state.freeShippingFromTier}
                error={errorText("freeShippingFromTier")}
                onChange={(event) =>
                  update({ freeShippingFromTier: event.currentTarget.value })
                }
              >
                {state.tiers.map((_tier, index) => (
                  <s-option key={index} value={String(index + 1)}>
                    {i18n.translate("shipping.tierOption", { tier: index + 1 })}
                  </s-option>
                ))}
              </s-select>
            ) : null}
          </s-stack>
        </s-section>
      </s-stack>
    </s-function-settings>
  );
}
