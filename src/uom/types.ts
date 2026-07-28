export type UomStatus = 'ACTIVE' | 'INACTIVE';

export type UnitOfMeasure = {
  id: string;
  organizationId: string;
  code: string;
  name: string;
  description: string | null;
  symbol: string | null;
  precisionScale: number | null;
  status: UomStatus;
  systemUnit: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type UnitOfMeasurePayload = {
  organizationId?: string | null;
  code: string;
  name: string;
  description?: string | null;
  symbol?: string | null;
  precisionScale?: number | null;
};

export type UnitOfMeasureListParams = {
  page?: number;
  size?: number;
  status?: UomStatus | '';
  search?: string;
};

export type RoundingModeOption = 'HALF_UP' | 'HALF_DOWN' | 'UP' | 'DOWN' | 'CEILING' | 'FLOOR';

export const ROUNDING_MODE_LABELS: Record<RoundingModeOption, string> = {
  HALF_UP: 'Arredondar para cima (0,5+)',
  HALF_DOWN: 'Arredondar para baixo (0,5-)',
  UP: 'Sempre para cima',
  DOWN: 'Sempre para baixo',
  CEILING: 'Teto',
  FLOOR: 'Piso',
};

export type UnitConversion = {
  id: string;
  fromUnitId: string;
  fromUnitCode: string;
  toUnitId: string;
  toUnitCode: string;
  factor: number;
  roundingMode: RoundingModeOption;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type UnitConversionPayload = {
  organizationId?: string | null;
  fromUnitId: string;
  toUnitId: string;
  factor: number;
  roundingMode?: RoundingModeOption;
};

export type UnitConversionSimulateRequest = {
  fromUnitId: string;
  toUnitId: string;
  quantity: number;
};

export type UnitConversionSimulateResponse = {
  inputQuantity: number;
  convertedQuantity: number;
};

export type ProductUnit = {
  id: string;
  productId: string;
  stockUnitId: string;
  stockUnitCode: string;
  purchaseUnitId: string;
  purchaseUnitCode: string;
  salesUnitId: string;
  salesUnitCode: string;
  purchaseToStockFactor: number;
  salesToStockFactor: number;
  roundingMode: RoundingModeOption;
  active: boolean;
};

export type ProductUnitPayload = {
  stockUnitId: string;
  purchaseUnitId: string;
  salesUnitId: string;
  purchaseToStockFactor: number;
  salesToStockFactor: number;
  roundingMode?: RoundingModeOption;
};
