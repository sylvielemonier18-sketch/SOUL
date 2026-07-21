import { Product, Basket, Beneficiary, ClientInfo } from '../types';

// Fallback configuration if environment variables are not yet populated
const SHOPIFY_DOMAIN = (import.meta as any).env.VITE_SHOPIFY_STORE_DOMAIN || 'kc1kbs-dp.myshopify.com';
const SHOPIFY_TOKEN = (import.meta as any).env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN || 'e5e4b5a17f23475e49f5076c7ac6c10e';

const GRAPHQL_URL = `https://${SHOPIFY_DOMAIN}/api/2024-07/graphql.json`;

async function shopifyQuery(query: string, variables: any = {}) {
  try {
    const response = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': SHOPIFY_TOKEN,
      },
      body: JSON.stringify({ query, variables }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Shopify API error: ${response.status} - ${text}`);
    }

    const json = await response.json();
    if (json.errors) {
      console.error('GraphQL Errors:', json.errors);
      throw new Error(json.errors[0]?.message || 'GraphQL error');
    }

    return json.data;
  } catch (error) {
    console.error('Failed to communicate with Shopify Storefront API:', error);
    throw error;
  }
}

export function mapShopifyProduct(node: any): Product {
  const firstVariant = node.variants?.edges?.[0]?.node;
  const price = firstVariant ? parseFloat(firstVariant.price.amount) : 0;
  const shopifyVariantId = firstVariant ? firstVariant.id : '';
  
  // Try to determine the category based on tags, productType or matching title
  let category = 'all';
  const typeOrTags = [node.productType, ...(node.tags || [])].map((t: string) => t?.toLowerCase());
  
  if (typeOrTags.some((t: string) => t.includes('riz') || t.includes('rice'))) {
    category = 'rice';
  } else if (typeOrTags.some((t: string) => t.includes('pois') || t.includes('bean') || t.includes('légumineuse'))) {
    category = 'beans';
  } else if (typeOrTags.some((t: string) => t.includes('pât') || t.includes('pasta') || t.includes('spaghetti'))) {
    category = 'pasta';
  } else if (typeOrTags.some((t: string) => t.includes('huil') || t.includes('oil'))) {
    category = 'oil';
  } else if (typeOrTags.some((t: string) => t.includes('lait') || t.includes('milk'))) {
    category = 'milk';
  } else if (typeOrTags.some((t: string) => t.includes('farin') || t.includes('flour') || t.includes('seryal') || t.includes('céréal'))) {
    category = 'flour';
  } else if (typeOrTags.some((t: string) => t.includes('conserv') || t.includes('canned'))) {
    category = 'canned';
  } else if (typeOrTags.some((t: string) => t.includes('sauc') || t.includes('condiment') || t.includes('tomat'))) {
    category = 'sauce';
  } else if (typeOrTags.some((t: string) => t.includes('œuf') || t.includes('egg'))) {
    category = 'eggs';
  } else if (typeOrTags.some((t: string) => t.includes('déjeuner') || t.includes('breakfast'))) {
    category = 'breakfast';
  } else if (typeOrTags.some((t: string) => t.includes('nettoy') || t.includes('clean') || t.includes('entretien'))) {
    category = 'cleaning';
  } else if (typeOrTags.some((t: string) => t.includes('hygièn') || t.includes('hygiene') || t.includes('essentiel'))) {
    category = 'hygiene';
  } else {
    // Check title if category is still all
    const titleLower = node.title.toLowerCase();
    if (titleLower.includes('riz') || titleLower.includes('rice')) category = 'rice';
    else if (titleLower.includes('pois') || titleLower.includes('pwa') || titleLower.includes('bean')) category = 'beans';
    else if (titleLower.includes('pasta') || titleLower.includes('spaghetti') || titleLower.includes('macaroni')) category = 'pasta';
    else if (titleLower.includes('huile') || titleLower.includes('lwil') || titleLower.includes('oil')) category = 'oil';
    else if (titleLower.includes('lait') || titleLower.includes('lèt') || titleLower.includes('milk')) category = 'milk';
    else if (titleLower.includes('farine') || titleLower.includes('farinn') || titleLower.includes('flour')) category = 'flour';
    else if (titleLower.includes('conserv') || titleLower.includes('sardine') || titleLower.includes('saumon') || titleLower.includes('canned')) category = 'canned';
    else if (titleLower.includes('sauce') || titleLower.includes('sòs') || titleLower.includes('ketchup')) category = 'sauce';
    else if (titleLower.includes('oeuf') || titleLower.includes('œuf') || titleLower.includes('ze') || titleLower.includes('egg')) category = 'eggs';
    else if (titleLower.includes('savon') || titleLower.includes('detergent') || titleLower.includes('soap') || titleLower.includes('clorox')) category = 'cleaning';
  }

  const weight = firstVariant?.weight ? `${firstVariant.weight} ${firstVariant.weightUnit || 'kg'}` : 'N/A';

  return {
    id: node.id,
    shopifyVariantId,
    name: node.title,
    price,
    category,
    description: node.description || '',
    weight,
    format: firstVariant?.title !== 'Default Title' ? firstVariant?.title : 'Sac/Unité',
    image: node.images?.edges?.[0]?.node?.url || 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=600',
    gallery: node.images?.edges?.map((e: any) => e.node.url) || [],
    inStock: node.availableForSale,
    popular: node.tags?.includes('popular') || false,
    isPromo: node.tags?.includes('promo') || false,
    promoPrice: node.tags?.includes('promo') && price > 5 ? Math.round(price * 0.9 * 100) / 100 : undefined
  };
}

export async function fetchShopifyProducts(): Promise<Product[]> {
  const query = `
    query getProducts {
      products(first: 100) {
        edges {
          node {
            id
            title
            handle
            description
            availableForSale
            productType
            tags
            images(first: 5) {
              edges {
                node {
                  url
                  altText
                }
              }
            }
            variants(first: 10) {
              edges {
                node {
                  id
                  title
                  weight
                  weightUnit
                  price {
                    amount
                    currencyCode
                  }
                  availableForSale
                }
              }
            }
          }
        }
      }
    }
  `;

  try {
    const data = await shopifyQuery(query);
    if (!data?.products?.edges) return [];
    
    return data.products.edges.map((edge: any) => mapShopifyProduct(edge.node));
  } catch (error) {
    console.error('Error fetching Shopify products:', error);
    throw error;
  }
}

export async function createShopifyCheckout(
  lineItems: { variantId: string; quantity: number }[],
  beneficiary: Beneficiary,
  clientInfo: ClientInfo
): Promise<string> {
  const mutation = `
    mutation checkoutCreate($input: CheckoutCreateInput!) {
      checkoutCreate(input: $input) {
        checkout {
          id
          webUrl
        }
        checkoutUserErrors {
          code
          field
          message
        }
      }
    }
  `;

  // Format custom checkout attributes with beneficiary and client info so it shows up in Shopify Admin
  const customAttributes = [
    { key: 'Bénéficiaire - Nom', value: beneficiary.fullName },
    { key: 'Bénéficiaire - Téléphone', value: beneficiary.phone },
    { key: 'Bénéficiaire - Deuxième Téléphone', value: beneficiary.phoneSecondary || 'N/A' },
    { key: 'Bénéficiaire - Département', value: beneficiary.department },
    { key: 'Bénéficiaire - Ville / Commune', value: `${beneficiary.city} / ${beneficiary.commune}` },
    { key: 'Bénéficiaire - Quartier / Zone', value: beneficiary.neighborhood },
    { key: 'Bénéficiaire - Adresse détaillée', value: beneficiary.addressDetails },
    { key: 'Bénéficiaire - Point de repère', value: beneficiary.landmark },
    { key: 'Bénéficiaire - Instructions', value: beneficiary.instructions || 'N/A' },
    { key: 'Expéditeur - Nom', value: clientInfo.fullName },
    { key: 'Expéditeur - Courriel', value: clientInfo.email },
    { key: 'Expéditeur - Téléphone', value: clientInfo.phone },
    { key: 'Expéditeur - Pays', value: clientInfo.country },
    { key: 'Expéditeur - Relation', value: clientInfo.relation },
  ];

  const variables = {
    input: {
      lineItems,
      customAttributes,
    },
  };

  try {
    const data = await shopifyQuery(mutation, variables);
    const errors = data?.checkoutCreate?.checkoutUserErrors;
    if (errors && errors.length > 0) {
      throw new Error(errors[0].message);
    }
    return data?.checkoutCreate?.checkout?.webUrl;
  } catch (error) {
    console.error('Error creating Shopify checkout:', error);
    throw error;
  }
}
