export type SchemaType = 'FAQPage' | 'Product' | 'Article' | 'LocalBusiness';

export interface FaqRow {
  question: string;
  answer: string;
}

export interface ProductSchemaInput {
  name: string;
  description: string;
  brand: string;
  sku: string;
  imageUrl: string;
  productUrl: string;
  price: string;
  currency: string;
  availability: 'InStock' | 'OutOfStock' | 'PreOrder';
  ratingValue: string;
  reviewCount: string;
}

export interface ArticleSchemaInput {
  headline: string;
  description: string;
  url: string;
  imageUrl: string;
  authorName: string;
  authorType: 'Person' | 'Organization';
  publisherName: string;
  publisherLogoUrl: string;
  datePublished: string;
  dateModified: string;
}

export interface LocalBusinessSchemaInput {
  name: string;
  businessType: string;
  url: string;
  telephone: string;
  priceRange: string;
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  addressCountry: string;
  openingHours: string;
}

export interface SchemaGeneratorInput {
  type: SchemaType;
  faqs: FaqRow[];
  product: ProductSchemaInput;
  article: ArticleSchemaInput;
  localBusiness: LocalBusinessSchemaInput;
}

export interface SchemaGeneratorResult {
  schemaObject: Record<string, unknown>;
  jsonLd: string;
  scriptTag: string;
  errors: string[];
  warnings: string[];
  isValid: boolean;
}

function cleanOptional(val: string): string | undefined {
  const trimmed = val.trim();
  return trimmed ? trimmed : undefined;
}

export function buildSchemaOutput(input: SchemaGeneratorInput): SchemaGeneratorResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  let schemaObject: Record<string, unknown> = {};

  if (input.type === 'FAQPage') {
    const validRows = input.faqs.filter((r) => r.question.trim() && r.answer.trim());
    if (validRows.length === 0) {
      errors.push('Add at least one complete Question and Answer pair.');
    } else if (validRows.length < 2) {
      warnings.push('Most FAQ pages perform best with 3 to 5 clear Q&A pairs.');
    }

    schemaObject = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: validRows.map((row) => ({
        '@type': 'Question',
        name: row.question.trim(),
        acceptedAnswer: {
          '@type': 'Answer',
          text: row.answer.trim(),
        },
      })),
    };
  } else if (input.type === 'Product') {
    const p = input.product;
    if (!p.name.trim()) errors.push('Product Name is required.');
    const numericPrice = Number(p.price);
    if (!p.price.trim() || !Number.isFinite(numericPrice) || numericPrice < 0) {
      errors.push('Offer Price must be a valid non-negative number.');
    }
    if (!p.imageUrl.trim()) warnings.push('Adding a Product Image URL improves Merchant & Rich Result eligibility.');

    const offer: Record<string, unknown> = {
      '@type': 'Offer',
      priceCurrency: p.currency.trim() || 'USD',
      price: Number.isFinite(numericPrice) ? numericPrice.toFixed(2) : '0.00',
      availability: `https://schema.org/${p.availability}`,
    };
    if (cleanOptional(p.productUrl)) offer.url = p.productUrl.trim();

    const ratingNum = Number(p.ratingValue);
    const reviewNum = Math.round(Number(p.reviewCount));
    const hasRating =
      p.ratingValue.trim() !== '' &&
      p.reviewCount.trim() !== '' &&
      Number.isFinite(ratingNum) &&
      ratingNum >= 1 &&
      ratingNum <= 5 &&
      Number.isFinite(reviewNum) &&
      reviewNum > 0;

    schemaObject = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.name.trim() || 'Untitled Product',
      ...(cleanOptional(p.description) ? { description: p.description.trim() } : {}),
      ...(cleanOptional(p.imageUrl) ? { image: [p.imageUrl.trim()] } : {}),
      ...(cleanOptional(p.sku) ? { sku: p.sku.trim() } : {}),
      ...(cleanOptional(p.brand)
        ? {
            brand: {
              '@type': 'Brand',
              name: p.brand.trim(),
            },
          }
        : {}),
      offers: offer,
      ...(hasRating
        ? {
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: ratingNum.toFixed(1),
              reviewCount: reviewNum,
            },
          }
        : {}),
    };
  } else if (input.type === 'Article') {
    const a = input.article;
    if (!a.headline.trim()) errors.push('Article Headline is required.');
    if (!a.authorName.trim()) errors.push('Author Name is required.');
    if (!a.datePublished.trim()) errors.push('Published Date is required.');
    if (a.headline.trim().length > 110) {
      warnings.push('Google recommends keeping Article headlines at or under 110 characters.');
    }

    const publisherObj: Record<string, unknown> = {
      '@type': 'Organization',
      name: a.publisherName.trim() || a.authorName.trim() || 'Publisher',
    };
    if (cleanOptional(a.publisherLogoUrl)) {
      publisherObj.logo = {
        '@type': 'ImageObject',
        url: a.publisherLogoUrl.trim(),
      };
    }

    schemaObject = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: a.headline.trim() || 'Untitled Article',
      ...(cleanOptional(a.description) ? { description: a.description.trim() } : {}),
      ...(cleanOptional(a.imageUrl) ? { image: [a.imageUrl.trim()] } : {}),
      ...(cleanOptional(a.url)
        ? {
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': a.url.trim(),
            },
          }
        : {}),
      author: {
        '@type': a.authorType,
        name: a.authorName.trim() || 'Author',
      },
      publisher: publisherObj,
      datePublished: a.datePublished.trim() || '2026-11-24',
      ...(cleanOptional(a.dateModified) ? { dateModified: a.dateModified.trim() } : {}),
    };
  } else {
    const lb = input.localBusiness;
    if (!lb.name.trim()) errors.push('Business Name is required.');
    if (!lb.streetAddress.trim() || !lb.addressLocality.trim() || !lb.addressRegion.trim()) {
      errors.push('Street Address, City, and State are required for US LocalBusiness markup.');
    }
    if (!lb.telephone.trim()) warnings.push('Adding a US phone number helps customers reach you from Search.');

    schemaObject = {
      '@context': 'https://schema.org',
      '@type': lb.businessType.trim() || 'LocalBusiness',
      name: lb.name.trim() || 'Local Business',
      ...(cleanOptional(lb.url) ? { url: lb.url.trim() } : {}),
      ...(cleanOptional(lb.telephone) ? { telephone: lb.telephone.trim() } : {}),
      ...(cleanOptional(lb.priceRange) ? { priceRange: lb.priceRange.trim() } : {}),
      address: {
        '@type': 'PostalAddress',
        streetAddress: lb.streetAddress.trim(),
        addressLocality: lb.addressLocality.trim(),
        addressRegion: lb.addressRegion.trim(),
        postalCode: lb.postalCode.trim(),
        addressCountry: lb.addressCountry.trim() || 'US',
      },
      ...(cleanOptional(lb.openingHours) ? { openingHours: lb.openingHours.trim() } : {}),
    };
  }

  const jsonLd = JSON.stringify(schemaObject, null, 2);
  const scriptTag = `<script type="application/ld+json">\n${jsonLd}\n</script>`;

  return {
    schemaObject,
    jsonLd,
    scriptTag,
    errors,
    warnings,
    isValid: errors.length === 0,
  };
}
