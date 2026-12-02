import { getProductInfo, getProductsInfo, ProductInfo } from './api';
import { isValidBarcode } from './shared/utils';

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (!sender.id || sender.id !== chrome.runtime.id) {
    return;
  }

  if (request?.type === 'getProductInfo') {
    if (!isValidBarcode(request.barcode)) {
      sendResponse(null);
      return;
    }
    getProductInfo(request.barcode)
      .then((data: ProductInfo) => {
        sendResponse(data);
      })
      .catch(() => {
        console.error('Error fetching product info');
        sendResponse(null);
      });
    return true;
  }

  if (request?.type === 'getProductsInfo') {
    const barcodes = Array.isArray(request.barcodes) ? request.barcodes.filter(isValidBarcode) : [];
    getProductsInfo(barcodes)
      .then((data: { products_info: ProductInfo[] }) => {
        sendResponse({ products: data?.products_info ?? [] });
      })
      .catch(() => {
        console.error('Error fetching products info');
        sendResponse({ products: [] });
      });
    return true;
  }
});
