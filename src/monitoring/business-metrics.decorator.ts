import { SetMetadata } from '@nestjs/common';

export const BUSINESS_METRIC = 'business_metric';

export interface BusinessMetricMetadata {
  operation: string;
  successCondition?: (result: any) => boolean;
  extractLabels?: (args: any[], result: any) => Record<string, string>;
}

export const TrackBusinessMetric = (metadata: BusinessMetricMetadata) => 
  SetMetadata(BUSINESS_METRIC, metadata);