import { http } from '@/services/http';

import type { ApiResponse } from '@/types/api';

import type { StoreProduct } from '@/storeProducts/types';



export const storeProductsApi = {

  listStoresByProduct(productId: string) {

    return http.get<ApiResponse<StoreProduct[]>>(

      `/api/v1/store-products/products/${productId}/stores`,

    );

  },

};


