import { isValidBarcode, sanitizeScore } from './shared/utils';

const BASE_URL = 'https://aletheia-server-1038641305939.europe-west9.run.app/api/v1/aletheia/products';
const MAX_BARCODES_PER_REQUEST = 2000;

export type ProductInfo = {
  barcode: string;
  name: string;
  nutriScore: string;
  ecoScore: string;
  novaGroup: string;
};

const scoreText = (value: unknown): string => {
  if (typeof value === 'string' && value.trim()) return value;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return 'Na';
};

const convertProductInfo = (data: {
  code?: unknown;
  product_name?: unknown;
  nutriscore_grade?: unknown;
  ecoscore_grade?: unknown;
  nova_group?: unknown;
}): ProductInfo => {
  const code = typeof data?.code === 'string' ? data.code : '';
  const name = typeof data?.product_name === 'string' ? data.product_name : '';
  return {
    barcode: isValidBarcode(code) ? code : '',
    name,
    nutriScore: sanitizeScore(scoreText(data?.nutriscore_grade)),
    ecoScore: sanitizeScore(scoreText(data?.ecoscore_grade)),
    novaGroup: sanitizeScore(scoreText(data?.nova_group)),
  };
};

export async function getProductInfo(barcode: string): Promise<ProductInfo> {
  if (!isValidBarcode(barcode)) {
    throw new Error('Invalid barcode');
  }
  const url = `${BASE_URL}/${encodeURIComponent(barcode)}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Product request failed (${response.status})`);
  }
  const data = await response.json();
  return convertProductInfo(data);
}

export async function getProductsInfo(barcodes: string[]): Promise<{ products_info: ProductInfo[] }> {
  const safeBarcodes = barcodes.filter(isValidBarcode).slice(0, MAX_BARCODES_PER_REQUEST);
  if (safeBarcodes.length === 0) {
    return { products_info: [] };
  }
  const response = await fetch(`${BASE_URL}/search`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ products: safeBarcodes }),
  });
  if (!response.ok) {
    throw new Error(`Product search failed (${response.status})`);
  }
  const data = await response.json();
  const products = Array.isArray(data?.products_info) ? data.products_info : [];
  return {
    products_info: products.map(convertProductInfo),
  };
}
