import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const DEFAULT_TITLE = 'AderaLink | Ethiopian Property & Vehicle Rental Platform | አደራ ሊንክ';
const DEFAULT_DESCRIPTION =
  "AderaLink (አደራ ሊንክ) is Ethiopia's premier trusted rental marketplace. Browse verified homes, apartments, condominium units, villas, car rentals, and secure commercial warehouses across Addis Ababa and all Ethiopian regional states with transparent pricing.";
const DEFAULT_IMAGE = 'https://aderalink.com/aderalink_long.png';
const BASE_URL = 'https://aderalink.com';

function updateMetaTag(selector, attribute, value) {
  if (!value) return;
  let element = document.querySelector(selector);
  if (!element) {
    element = document.createElement('meta');
    const [attrName, attrValue] = selector
      .replace('meta[', '')
      .replace(']', '')
      .split('=');
    element.setAttribute(attrName, attrValue.replace(/["']/g, ''));
    document.head.appendChild(element);
  }
  element.setAttribute(attribute, value);
}

function updateLinkTag(rel, href) {
  if (!href) return;
  let element = document.querySelector(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);
    document.head.appendChild(element);
  }
  element.setAttribute('href', href);
}

function updateStructuredData(schemaData) {
  const existing = document.getElementById('dynamic-json-ld');
  if (existing) {
    existing.remove();
  }

  if (schemaData) {
    const script = document.createElement('script');
    script.id = 'dynamic-json-ld';
    script.type = 'application/ld+json';
    script.text = JSON.stringify(schemaData);
    document.head.appendChild(script);
  }
}

/**
 * Reusable dynamic SEO component
 * Updates document head (title, description, OpenGraph, Twitter, Canonical, Schema.org)
 */
export default function SEO({
  title,
  description,
  keywords,
  image,
  type = 'website',
  schema,
}) {
  const location = useLocation();

  useEffect(() => {
    const currentUrl = `${BASE_URL}${location.pathname}${location.search}`;
    const pageTitle = title ? `${title} | AderaLink` : DEFAULT_TITLE;
    const pageDesc = description || DEFAULT_DESCRIPTION;
    const pageImage = image || DEFAULT_IMAGE;

    // 1. Primary document title
    document.title = pageTitle;

    // 2. Primary Meta Tags
    updateMetaTag('meta[name="title"]', 'content', pageTitle);
    updateMetaTag('meta[name="description"]', 'content', pageDesc);
    if (keywords) {
      updateMetaTag('meta[name="keywords"]', 'content', keywords);
    }

    // 3. Canonical URL
    updateLinkTag('canonical', currentUrl);

    // 4. OpenGraph Tags
    updateMetaTag('meta[property="og:title"]', 'content', pageTitle);
    updateMetaTag('meta[property="og:description"]', 'content', pageDesc);
    updateMetaTag('meta[property="og:url"]', 'content', currentUrl);
    updateMetaTag('meta[property="og:image"]', 'content', pageImage);
    updateMetaTag('meta[property="og:type"]', 'content', type);

    // 5. Twitter Card Tags
    updateMetaTag('meta[name="twitter:title"]', 'content', pageTitle);
    updateMetaTag('meta[name="twitter:description"]', 'content', pageDesc);
    updateMetaTag('meta[name="twitter:url"]', 'content', currentUrl);
    updateMetaTag('meta[name="twitter:image"]', 'content', pageImage);

    // 6. Structured Data (JSON-LD)
    if (schema) {
      updateStructuredData(schema);
    } else {
      updateStructuredData(null);
    }

    return () => {
      // Clean up dynamic schema when component unmounts
      updateStructuredData(null);
    };
  }, [title, description, keywords, image, type, schema, location]);

  return null;
}
