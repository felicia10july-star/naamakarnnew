'use client';

import React from 'react';
import resourcesData from '@/data/resourcesData.json';

interface ResourceItem {
  id: string;
  name: string;
  url: string;
  categoryTag: string;
  tagTheme: string;
  description: string;
  ctaText: string;
  icon: string;
}

interface ResourceCategory {
  id: string;
  name: string;
  badge: string;
  badgeColor: string;
  description: string;
  items: ResourceItem[];
}

export default function ParentingResourcesSection() {
  const { sectionTitle, sectionSubtitle, categories } = resourcesData as {
    sectionTitle: string;
    sectionSubtitle: string;
    categories: ResourceCategory[];
  };

  // Google Analytics / GTM outbound click tracking
  const handleOutboundClick = (item: ResourceItem, categoryName: string) => {
    if (typeof window !== 'undefined') {
      try {
        // Standard Google Analytics 4 (gtag.js)
        if (typeof (window as unknown as { gtag?: Function }).gtag === 'function') {
          (window as unknown as { gtag: Function }).gtag('event', 'outbound_resource_click', {
            event_category: 'Outbound Resource',
            event_label: `${categoryName} - ${item.name}`,
            resource_name: item.name,
            resource_category: categoryName,
            category_tag: item.categoryTag,
            destination_url: item.url,
          });
        }

        // Google Tag Manager (dataLayer)
        const dataLayer = (window as unknown as { dataLayer?: unknown[] }).dataLayer;
        if (Array.isArray(dataLayer)) {
          dataLayer.push({
            event: 'outbound_resource_click',
            resource_name: item.name,
            resource_category: categoryName,
            category_tag: item.categoryTag,
            destination_url: item.url,
          });
        }
      } catch (err) {
        // Graceful silent fallback
        console.debug('Analytics tracking skipped:', err);
      }
    }
  };

  // Generate ItemList JSON-LD Schema for rich snippet crawl context
  const allItems = categories.flatMap((cat) => cat.items);
  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: sectionTitle,
    description: sectionSubtitle,
    numberOfItems: allItems.length,
    itemListElement: allItems.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      description: item.description,
      url: item.url,
    })),
  };

  // Helper for tag theme colors
  const getTagBadgeStyle = (theme: string) => {
    switch (theme) {
      case 'emerald':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/80 group-hover:bg-emerald-100';
      case 'purple':
        return 'bg-purple-50 text-purple-700 border-purple-200/80 group-hover:bg-purple-100';
      case 'blue':
        return 'bg-sky-50 text-sky-700 border-sky-200/80 group-hover:bg-sky-100';
      case 'amber':
        return 'bg-amber-50 text-amber-800 border-amber-200/80 group-hover:bg-amber-100';
      case 'rose':
        return 'bg-rose-50 text-rose-700 border-rose-200/80 group-hover:bg-rose-100';
      default:
        return 'bg-orange-50 text-[#cc5200] border-orange-200 group-hover:bg-orange-100';
    }
  };

  // Helper for icon rendering
  const renderIcon = (icon: string) => {
    switch (icon) {
      case 'health':
        return (
          <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        );
      case 'calendar':
        return (
          <svg className="w-5 h-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        );
      case 'community':
        return (
          <svg className="w-5 h-5 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        );
      case 'shield':
        return (
          <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        );
      case 'sparkles':
      default:
        return (
          <svg className="w-5 h-5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
          </svg>
        );
    }
  };

  return (
    <>
      {/* ItemList JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

      <aside
        role="complementary"
        aria-label={sectionTitle}
        className="mt-14 mb-8 pt-8 pb-10 px-5 sm:px-8 rounded-3xl border border-orange-200/90 bg-gradient-to-br from-[#fffbf5] via-white to-[#fff5ea] shadow-lg shadow-orange-500/5 relative overflow-hidden"
      >
        {/* Subtle Decorative Background Glow */}
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-gradient-to-br from-orange-200/30 to-amber-200/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-gradient-to-tr from-orange-100/40 to-yellow-200/20 rounded-full blur-3xl pointer-events-none" />

        {/* Section Header */}
        <div className="relative z-10 mb-8 pb-6 border-b border-orange-100">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 bg-orange-100/90 text-[#cc5200] text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full border border-orange-200/70">
              <span className="w-2 h-2 rounded-full bg-[#ff5e00] animate-pulse" />
              Verified Directory
            </span>
            <span className="text-xs text-amber-900/60 font-medium hidden sm:inline-block">
              • Curated for Expectant & New Parents
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#3d0c02] tracking-tight leading-snug">
            {sectionTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#5a2200]/80 mt-2 max-w-2xl leading-relaxed">
            {sectionSubtitle}
          </p>
        </div>

        {/* Categories Container */}
        <div className="relative z-10 space-y-10">
          {categories.map((category) => (
            <section key={category.id} aria-label={category.name}>
              {/* Category Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-[#ff9933] to-[#ff5e00]" />
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#3d0c02]">
                    {category.name}
                  </h3>
                </div>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200/70">
                  {category.badge}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-gray-600 mb-4 pl-4">
                {category.description}
              </p>

              {/* Resource Cards Grid */}
              <div
                className={`grid grid-cols-1 ${
                  category.items.length === 3
                    ? 'md:grid-cols-3'
                    : 'md:grid-cols-2'
                } gap-4`}
              >
                {category.items.map((item) => (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleOutboundClick(item, category.name)}
                    className="group relative flex flex-col justify-between p-5 rounded-2xl bg-white border border-orange-100/90 shadow-sm hover:shadow-md hover:border-orange-300 transition-all duration-300 hover:-translate-y-1 no-underline"
                    title={`Visit ${item.name} (${item.categoryTag})`}
                  >
                    {/* Top Row: Icon + Category Tag + External Arrow */}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-orange-50/80 border border-orange-100 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                            {renderIcon(item.icon)}
                          </div>
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border transition-colors duration-200 ${getTagBadgeStyle(
                              item.tagTheme
                            )}`}
                          >
                            {item.categoryTag}
                          </span>
                        </div>

                        {/* Animated Arrow Icon */}
                        <div className="w-7 h-7 rounded-full bg-orange-50 text-[#cc5200] flex items-center justify-center group-hover:bg-[#ff5e00] group-hover:text-white transition-all duration-300">
                          <svg
                            className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="2.5"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" transform="rotate(-45 12 12)" />
                          </svg>
                        </div>
                      </div>

                      {/* Resource Title */}
                      <h4 className="text-base font-extrabold text-[#3d0c02] group-hover:text-[#cc5200] transition-colors duration-200 leading-snug mb-2">
                        {item.name}
                      </h4>

                      {/* Description */}
                      <p className="text-xs sm:text-sm text-[#5a2200]/80 leading-relaxed mb-4">
                        {item.description}
                      </p>
                    </div>

                    {/* Micro CTA Button */}
                    <div className="pt-3 border-t border-orange-50 mt-auto flex items-center justify-between text-xs font-bold text-[#cc5200] group-hover:text-[#ff5e00]">
                      <span>{item.ctaText}</span>
                      <span className="text-xs font-extrabold tracking-wider group-hover:translate-x-1 transition-transform duration-200">
                        →
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Footer Disclaimer */}
        <div className="relative z-10 mt-8 pt-4 border-t border-orange-100/80 flex flex-wrap items-center justify-between text-[11px] text-gray-500 gap-2">
          <span>
            💡 <strong>Editorial Integrity:</strong> All external recommendations are independently selected to support baby wellness and family planning.
          </span>
          <span className="text-[10px] text-gray-400">
            External Links • Opens in new tab
          </span>
        </div>
      </aside>
    </>
  );
}
