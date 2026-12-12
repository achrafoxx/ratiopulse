import TikTokShopCalculator from '@/components/tools/TikTokShopCalculator';
import ShopifyCalculator from '@/components/tools/ShopifyCalculator';
import StripePayPalCalculator from '@/components/tools/StripePayPalCalculator';
import SerpPreviewTool from '@/components/tools/SerpPreviewTool';
import SchemaGeneratorTool from '@/components/tools/SchemaGeneratorTool';
import RoasCalculator from '@/components/tools/RoasCalculator';
import SelfEmploymentTaxCalculator from '@/components/tools/SelfEmploymentTaxCalculator';
import AmazonFbaCalculator from '@/components/tools/AmazonFbaCalculator';
import EtsyCalculator from '@/components/tools/EtsyCalculator';
import FreelanceRateCalculator from '@/components/tools/FreelanceRateCalculator';
import LtvCacCalculator from '@/components/tools/LtvCacCalculator';
import RobotsTxtGeneratorTool from '@/components/tools/RobotsTxtGeneratorTool';
import CpmFunnelCalculator from '@/components/tools/CpmFunnelCalculator';
import DropshippingCalculator from '@/components/tools/DropshippingCalculator';
import MetaOgGeneratorTool from '@/components/tools/MetaOgGeneratorTool';
import UtmBuilderTool from '@/components/tools/UtmBuilderTool';
import QuarterlyTaxCalculator from '@/components/tools/QuarterlyTaxCalculator';
import EmailRoiCalculator from '@/components/tools/EmailRoiCalculator';
import type { ToolDefinition } from '@/types/tool';

interface CalculatorWidgetProps {
  tool: ToolDefinition;
}

export default function CalculatorWidget({ tool }: CalculatorWidgetProps) {
  switch (tool.slug) {
    case 'tiktok-shop-profit-calculator':
      return <TikTokShopCalculator tool={tool} />;
    case 'shopify-fee-calculator':
      return <ShopifyCalculator tool={tool} />;
    case 'stripe-paypal-fee-calculator':
      return <StripePayPalCalculator tool={tool} />;
    case 'google-serp-preview-tool':
      return <SerpPreviewTool tool={tool} />;
    case 'schema-markup-generator':
      return <SchemaGeneratorTool tool={tool} />;
    case 'roas-break-even-calculator':
      return <RoasCalculator tool={tool} />;
    case '1099-self-employment-tax-calculator':
      return <SelfEmploymentTaxCalculator tool={tool} />;
    case 'amazon-fba-profit-calculator':
      return <AmazonFbaCalculator tool={tool} />;
    case 'etsy-seller-fee-calculator':
      return <EtsyCalculator tool={tool} />;
    case 'freelance-hourly-rate-calculator':
      return <FreelanceRateCalculator tool={tool} />;
    case 'ltv-cac-ratio-calculator':
      return <LtvCacCalculator tool={tool} />;
    case 'robots-txt-generator':
      return <RobotsTxtGeneratorTool tool={tool} />;
    case 'cpm-cpc-funnel-calculator':
      return <CpmFunnelCalculator tool={tool} />;
    case 'dropshipping-profit-calculator':
      return <DropshippingCalculator tool={tool} />;
    case 'meta-tag-og-generator':
      return <MetaOgGeneratorTool tool={tool} />;
    case 'utm-builder-generator':
      return <UtmBuilderTool tool={tool} />;
    case 'quarterly-estimated-tax-calculator':
      return <QuarterlyTaxCalculator tool={tool} />;
    case 'email-marketing-roi-calculator':
      return <EmailRoiCalculator tool={tool} />;
    default:
      return null;
  }
}
