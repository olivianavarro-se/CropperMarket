import { JsonLd } from "@/components/seo/json-ld"
import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site"

export function StructuredData() {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": absoluteUrl("/#organization"),
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl("/favicon.png"),
    description: "HayResource is a hay marketplace connecting farmers, ranchers, hay growers, and hay brokers.",
  }

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    name: SITE_NAME,
    alternateName: "HayResource Marketplace",
    url: SITE_URL,
    description: "Buy and sell hay online. Find hay for sale from local hay growers and brokers.",
    publisher: { "@id": absoluteUrl("/#organization") },
  }

  return (
    <>
      <JsonLd data={organizationSchema} />
      <JsonLd data={websiteSchema} />
    </>
  )
}
