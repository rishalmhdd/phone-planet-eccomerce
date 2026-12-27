import { useMemo, useState } from 'react';
import { BrandLogo } from './components/BrandLogo';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { CustomSelect } from './components/CustomSelect';
import { ArrowRightIcon, BagIcon, CloseIcon, SearchIcon } from './components/Icons';
import { ProductModal } from './components/ProductModal';
import { TrackOrderModal } from './components/TrackOrderModal';
import {
  ALL_MODELS,
  CATEGORIES,
  CategoryId,
  DemoOrder,
  INITIAL_DEMO_ORDERS,
  PHONE_BRANDS,
  PRODUCTS,
  Product,
  ProductVariant,
  STORE_INFO,
  formatINR,
  getDiscountPercent,
} from './data/catalog';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'discount';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'discount', label: 'Biggest Discount' },
];

const HERO_SLIDES = [
  { product: PRODUCTS[2], caption: 'Petrol Vegan Leather Case', tag: 'Cases' },
  { product: PRODUCTS[3], caption: '65W GaN Dual USB-C Charger', tag: 'Charging' },
  { product: PRODUCTS[5], caption: 'Slate ANC Wireless Earbuds', tag: 'Audio' },
];

export default function App() {
  const [heroIndex, setHeroIndex] = useState(0);
  const [selectedBrandId, setSelectedBrandId] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [expandedDirBrand, setExpandedDirBrand] = useState<string>('apple');

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cardVariantIdx, setCardVariantIdx] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [trackOpen, setTrackOpen] = useState(false);
  const [trackInitialId, setTrackInitialId] = useState<string | undefined>(undefined);
  const [orders, setOrders] = useState<DemoOrder[]>(INITIAL_DEMO_ORDERS);
  const [toast, setToast] = useState<string | null>(null);

  const selectedBrand = useMemo(
    () => PHONE_BRANDS.find((b) => b.id === selectedBrandId) || null,
    [selectedBrandId]
  );

  const brandOptions = useMemo(
    () =>
      PHONE_BRANDS.map((b) => ({
        value: b.id,
        label: b.name,
        meta: `${b.models.length}`,
      })),
    []
  );

  const modelOptions = useMemo(
    () => (selectedBrand ? selectedBrand.models.map((m) => ({ value: m, label: m })) : []),
    [selectedBrand]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = PRODUCTS.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;

      if (selectedModel) {
        const fits = p.universal || p.compatibleModels.includes(selectedModel);
        if (!fits) return false;
      } else if (selectedBrand) {
        const fitsBrand =
          p.universal ||
          selectedBrand.models.some((model) => p.compatibleModels.includes(model));
        if (!fitsBrand) return false;
      }

      if (q) {
        const haystack = [
          p.name,
          p.shortSubtitle,
          p.brandTag,
          p.category,
          ...p.variants.map((v) => v.sku),
          ...p.compatibleModels,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'discount') {
      return [...list].sort(
        (a, b) => getDiscountPercent(b.price, b.mrp) - getDiscountPercent(a.price, a.mrp)
      );
    }
    return list;
  }, [activeCategory, selectedBrand, selectedModel, searchQuery, sortBy]);

  const searchSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return { models: [], products: [] };
    return {
      models: ALL_MODELS.filter((m) => m.model.toLowerCase().includes(q)).slice(0, 4),
      products: PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.variants.some((v) => v.sku.toLowerCase().includes(q))
      ).slice(0, 3),
    };
  }, [searchQuery]);

  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  const triggerToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const handleAddToCart = (product: Product, variant: ProductVariant, modelLabel: string) => {
    const key = `${product.id}__${variant.id}__${modelLabel}`;
    setCartItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          variantName: variant.name,
          sku: variant.sku,
          selectedModel: modelLabel,
          image: variant.image,
          price: product.price,
          mrp: product.mrp,
          qty: 1,
        },
      ];
    });
    triggerToast(`Added ${product.name}`);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const handleRemoveCartItem = (key: string) => {
    setCartItems((prev) => prev.filter((i) => i.key !== key));
  };

  const handlePlaceDemoOrder = (order: DemoOrder) => {
    setOrders((prev) => [order, ...prev]);
    setCartItems([]);
  };

  const scrollToCatalog = () => {
    document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectModelFromDirectory = (brandId: string, model: string) => {
    setSelectedBrandId(brandId);
    setSelectedModel(model);
    setActiveCategory('all');
    scrollToCatalog();
  };

  const clearModelFilter = () => {
    setSelectedBrandId('');
    setSelectedModel('');
  };

  const dirBrand = PHONE_BRANDS.find((b) => b.id === expandedDirBrand) || PHONE_BRANDS[0];
  const currentHero = HERO_SLIDES[heroIndex];

  return (
    <div className="min-h-screen bg-white text-[#12161C]">
      {/* Header — quiet, single row, solid obsidian-navy matching logo theme */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0C1016]">
        <div className="mx-auto flex h-[66px] max-w-[1280px] items-center justify-between gap-5 px-5 sm:px-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="shrink-0"
            aria-label="Phone Planet home"
          >
            <BrandLogo tone="light" />
          </a>

          <nav className="hidden items-center gap-8 text-[13px] font-medium text-[#B8C2D0] lg:flex">
            <a href="#catalog-section" className="transition hover:text-white">
              Shop
            </a>
            <a href="#brands-directory" className="transition hover:text-white">
              Models
            </a>
            <a href="#about-store" className="transition hover:text-white">
              Stores
            </a>
            <button
              type="button"
              onClick={() => {
                setTrackInitialId(orders[0]?.orderId);
                setTrackOpen(true);
              }}
              className="transition hover:text-white"
            >
              Track order
            </button>
          </nav>

          <div className="flex items-center gap-3">
            {/* Desktop Search */}
            <div className="relative hidden w-60 md:block">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-[15px] w-[15px] -translate-y-1/2 text-[#7C8797]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search model or SKU"
                className="h-9 w-full rounded-[2px] border border-white/15 bg-white/[0.06] pl-9 pr-8 text-[13px] text-white placeholder:text-[#7C8797] outline-none transition focus:border-[#35C6C0]/75 focus:bg-white/[0.09]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7C8797] hover:text-white"
                >
                  <CloseIcon className="h-3 w-3" />
                </button>
              )}

              {searchQuery.trim().length >= 2 &&
                (searchSuggestions.models.length > 0 || searchSuggestions.products.length > 0) && (
                  <div className="animate-panel-fade absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-[2px] border border-[#CFD5DE] bg-white shadow-[0_14px_34px_-10px_rgba(12,16,22,0.25)]">
                    {searchSuggestions.models.length > 0 && (
                      <div className="border-b border-[#ECEFF3] p-1.5">
                        <p className="px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#818996]">
                          Phone models
                        </p>
                        {searchSuggestions.models.map((m) => (
                          <button
                            key={m.model}
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              handleSelectModelFromDirectory(m.brandId, m.model);
                            }}
                            className="flex w-full items-center justify-between rounded-[2px] px-2.5 py-1.5 text-left text-[13px] text-[#12161C] hover:bg-[#F2F3F5]"
                          >
                            <span>{m.model}</span>
                            <span className="text-[11px] text-[#818996]">{m.brandName}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchSuggestions.products.length > 0 && (
                      <div className="p-1.5">
                        <p className="px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#818996]">
                          Products
                        </p>
                        {searchSuggestions.products.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              setActiveProduct(p);
                            }}
                            className="flex w-full items-center gap-2.5 rounded-[2px] px-2.5 py-1.5 text-left hover:bg-[#F2F3F5]"
                          >
                            <img
                              src={p.variants[0].image}
                              alt=""
                              className="h-8 w-8 rounded-[2px] bg-[#F2F3F5] object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[13px] font-medium text-[#12161C]">
                                {p.name}
                              </p>
                              <p className="tabular text-[11px] text-[#5A6270]">
                                {formatINR(p.price)}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
            </div>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open cart with ${cartCount} items`}
              className="inline-flex h-9 items-center gap-2 rounded-[2px] bg-white px-3.5 text-[13px] font-medium text-[#0C1016] transition hover:bg-[#EAEEF3]"
            >
              <BagIcon className="h-[15px] w-[15px]" />
              <span className="hidden sm:inline">Cart</span>
              <span className="tabular text-[12px] text-[#5A6270]">{cartCount}</span>
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="border-t border-white/10 px-5 py-2.5 md:hidden">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#7C8797]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search phone model, cover or charger"
              className="h-9 w-full rounded-[2px] border border-white/15 bg-white/[0.06] pl-9 pr-3 text-[13px] text-white placeholder:text-[#7C8797] outline-none focus:border-[#35C6C0]/75"
            />
          </div>
        </div>
      </header>

      <main id="top">
        {/* HERO — Confident flagship split with ONE focal product switcher (01/02/03) */}
        <section className="bg-[#0C1016] text-white">
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-5 py-12 sm:px-8 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:py-16">
            {/* Left column */}
            <div className="lg:col-span-6">
              <h1 className="font-display text-[36px] font-semibold leading-[1.08] tracking-[-0.025em] text-white sm:text-[46px] lg:text-[50px]">
                Covers, chargers &amp; everyday mobile gear.
              </h1>

              <p className="mt-4 max-w-[460px] text-[15px] leading-[1.6] text-[#9AA5B4]">
                Direct from {STORE_INFO.parentName} retail counters to your doorstep. Pick your
                exact handset below to filter matching accessories before checkout.
              </p>

              {/* Custom-dropdown model finder card */}
              <div className="mt-8 max-w-[540px] rounded-[2px] bg-white p-5 text-[#12161C]">
                <div className="mb-3 flex items-baseline justify-between">
                  <span className="font-display text-[13px] font-semibold text-[#12161C]">
                    Filter by phone model
                  </span>
                  {(selectedBrandId || selectedModel) && (
                    <button
                      type="button"
                      onClick={clearModelFilter}
                      className="text-[12px] font-medium text-[#0B7A75] underline-offset-4 hover:underline"
                    >
                      Reset filter
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <div className="sm:col-span-4">
                    <CustomSelect
                      placeholder="Brand"
                      value={selectedBrandId}
                      options={brandOptions}
                      allowEmpty
                      emptyLabel="All brands"
                      onChange={(val) => {
                        setSelectedBrandId(val);
                        setSelectedModel('');
                      }}
                    />
                  </div>

                  <div className="sm:col-span-5">
                    <CustomSelect
                      placeholder={selectedBrand ? 'Select model' : 'Pick brand first'}
                      value={selectedModel}
                      options={modelOptions}
                      disabled={!selectedBrand}
                      searchable
                      searchPlaceholder="Search model..."
                      allowEmpty
                      emptyLabel={selectedBrand ? `All ${selectedBrand.name}` : 'All models'}
                      onChange={setSelectedModel}
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <button
                      type="button"
                      onClick={scrollToCatalog}
                      className="flex h-11 w-full items-center justify-center gap-1.5 rounded-[2px] bg-[#0C1016] px-4 text-[13px] font-medium text-white transition hover:bg-[#1E2633]"
                    >
                      Show
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#6E7785]">
                  <span>Quick pick:</span>
                  {[
                    { brandId: 'apple', model: 'iPhone 15 Pro' },
                    { brandId: 'samsung', model: 'Galaxy S24 Ultra' },
                    { brandId: 'oneplus', model: 'OnePlus 12R' },
                  ].map((item) => (
                    <button
                      key={item.model}
                      type="button"
                      onClick={() => handleSelectModelFromDirectory(item.brandId, item.model)}
                      className="text-[#1E242D] underline decoration-[#CFD5DE] underline-offset-4 transition hover:text-[#0B7A75] hover:decoration-[#0B7A75]"
                    >
                      {item.model}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right column — Single calm editorial product frame with interactive switcher */}
            <div className="lg:col-span-6 lg:pl-6">
              <div className="overflow-hidden rounded-[2px] bg-white">
                <button
                  type="button"
                  onClick={() => setActiveProduct(currentHero.product)}
                  className="group block w-full text-left focus:outline-none"
                >
                  <div className="aspect-[16/11] w-full overflow-hidden bg-[#F2F3F5]">
                    <img
                      src={currentHero.product.variants[0].image}
                      alt={currentHero.product.name}
                      className="h-full w-full object-contain p-4 transition duration-500 ease-out group-hover:scale-[1.03] sm:p-6"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4 border-t border-[#ECEFF3] px-5 py-3.5 text-[#12161C]">
                    <div className="min-w-0">
                      <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#818996]">
                        {currentHero.tag}
                      </span>
                      <p className="truncate font-display text-[15px] font-semibold">
                        {currentHero.caption}
                      </p>
                    </div>
                    <span className="tabular shrink-0 text-[15px] font-semibold text-[#12161C]">
                      {formatINR(currentHero.product.price)}
                    </span>
                  </div>
                </button>
              </div>

              {/* Clean switcher controls */}
              <div className="mt-3 flex items-center justify-between text-[12px]">
                <div className="flex items-center gap-5">
                  {HERO_SLIDES.map((slide, idx) => {
                    const active = idx === heroIndex;
                    return (
                      <button
                        key={slide.product.id}
                        type="button"
                        onClick={() => setHeroIndex(idx)}
                        className={`tabular border-b pb-1 transition ${
                          active
                            ? 'border-[#35C6C0] font-medium text-white'
                            : 'border-transparent text-[#7C8797] hover:text-[#CBD5E1]'
                        }`}
                      >
                        0{idx + 1} {slide.tag}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProduct(currentHero.product)}
                  className="text-[#9AA5B4] underline-offset-4 transition hover:text-white hover:underline"
                >
                  Inspect item
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Quiet Text-First Service Strip (no repetitive icon badges) */}
        <section className="border-b border-[#E4E7EC] bg-white">
          <div className="mx-auto grid max-w-[1280px] grid-cols-2 divide-y divide-[#ECEFF3] sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:divide-[#ECEFF3]">
            {[
              { title: 'Free courier above ₹499', desc: 'Flat ₹49 below threshold' },
              { title: 'Same-day store dispatch', desc: 'Orders placed before 4 PM' },
              { title: 'GST tax invoice', desc: 'Included with every parcel' },
              { title: 'Tracked delivery', desc: 'Delhivery & Shiprocket updates' },
            ].map((item) => (
              <div key={item.title} className="px-5 py-4 sm:px-7">
                <p className="text-[13px] font-semibold text-[#12161C]">{item.title}</p>
                <p className="mt-0.5 text-[12px] text-[#6E7785]">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* =========================================================
            STANDARD WHITE PRODUCT CATALOG
            ========================================================= */}
        <section id="catalog-section" className="bg-white py-14 sm:py-16">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-[26px] font-semibold text-[#12161C] sm:text-[30px]">
                  {selectedModel
                    ? `Accessories for ${selectedModel}`
                    : selectedBrand
                      ? `${selectedBrand.name} Accessories`
                      : 'Catalog'}
                </h2>
                <p className="mt-1 text-[13.5px] text-[#5A6270]">
                  <span className="tabular font-medium text-[#12161C]">
                    {filteredProducts.length}
                  </span>{' '}
                  {filteredProducts.length === 1 ? 'item' : 'items'} in stock for courier dispatch.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[12px] text-[#818996]">Sort</span>
                <div className="w-44">
                  <CustomSelect
                    compact
                    align="right"
                    placeholder="Sort"
                    value={sortBy}
                    options={SORT_OPTIONS}
                    onChange={(val) => setSortBy(val as SortOption)}
                  />
                </div>
              </div>
            </div>

            {/* Clean Architectural Underline Category Tabs */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E7EC]">
              <div className="no-scrollbar flex items-center gap-6 overflow-x-auto">
                {CATEGORIES.map((cat) => {
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`shrink-0 border-b-2 pb-3 text-[13.5px] transition ${
                        active
                          ? 'border-[#12161C] font-semibold text-[#12161C]'
                          : 'border-transparent font-medium text-[#6E7785] hover:text-[#12161C]'
                      }`}
                    >
                      {cat.label}
                      <span className="tabular ml-1.5 text-[11.5px] font-normal text-[#9AA2AF]">
                        {cat.countLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {(selectedModel || selectedBrand || searchQuery) && (
                <div className="flex items-center gap-3 pb-3 text-[12px]">
                  {(selectedModel || selectedBrand) && (
                    <button
                      type="button"
                      onClick={clearModelFilter}
                      className="inline-flex items-center gap-1.5 font-medium text-[#0B7A75] hover:underline"
                    >
                      {selectedModel || selectedBrand?.name}
                      <CloseIcon className="h-2.5 w-2.5" />
                    </button>
                  )}
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="inline-flex items-center gap-1.5 font-medium text-[#12161C] hover:underline"
                    >
                      “{searchQuery}”
                      <CloseIcon className="h-2.5 w-2.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Product Grid */}
            {filteredProducts.length === 0 ? (
              <div className="mt-10 rounded-[2px] border border-dashed border-[#CFD5DE] py-16 text-center">
                <p className="text-[14.5px] font-medium text-[#12161C]">
                  No items match your current filter.
                </p>
                <p className="mt-1 text-[13px] text-[#6E7785]">
                  Clear the model filter or switch back to all accessories.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    clearModelFilter();
                    setActiveCategory('all');
                    setSearchQuery('');
                  }}
                  className="mt-4 h-9 rounded-[2px] bg-[#0C1016] px-4 text-[12.5px] font-medium text-white hover:bg-[#1E2633]"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="mt-9 grid grid-cols-1 gap-x-6 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => {
                  const activeIdx = cardVariantIdx[product.id] ?? 0;
                  const currentVariant = product.variants[activeIdx] || product.variants[0];
                  const discount = getDiscountPercent(product.price, product.mrp);

                  return (
                    <article key={product.id} className="group flex flex-col bg-white">
                      <button
                        type="button"
                        onClick={() => setActiveProduct(product)}
                        className="relative block aspect-square w-full overflow-hidden rounded-[2px] bg-[#F2F3F5] text-left focus:outline-none"
                        aria-label={`View ${product.name}`}
                      >
                        <img
                          src={currentVariant.image}
                          alt={`${product.name} — ${currentVariant.name}`}
                          className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      </button>

                      <div className="mt-3.5 flex flex-1 flex-col">
                        <div className="flex items-baseline justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => setActiveProduct(product)}
                            className="text-left font-display text-[15.5px] font-semibold leading-snug text-[#12161C] transition hover:text-[#0B7A75]"
                          >
                            {product.name}
                          </button>
                          <span className="tabular shrink-0 text-[15px] font-semibold text-[#12161C]">
                            {formatINR(product.price)}
                          </span>
                        </div>

                        <div className="mt-1 flex items-center justify-between gap-3 text-[12.5px]">
                          <span className="truncate text-[#6E7785]">{product.shortSubtitle}</span>
                          <span className="tabular shrink-0 text-[12px] text-[#9AA2AF] line-through">
                            {formatINR(product.mrp)}
                          </span>
                        </div>

                        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#ECEFF3] pt-3.5">
                          <div className="flex items-center gap-2">
                            {product.variants.map((v, idx) => (
                              <button
                                key={v.id}
                                type="button"
                                title={v.name}
                                aria-label={`Select ${v.name} finish`}
                                onClick={() =>
                                  setCardVariantIdx((prev) => ({ ...prev, [product.id]: idx }))
                                }
                                className={`h-3.5 w-3.5 rounded-full border transition ${
                                  idx === activeIdx
                                    ? 'border-[#12161C] ring-1 ring-[#12161C] ring-offset-2'
                                    : 'border-black/20 hover:border-[#12161C]'
                                }`}
                                style={{ backgroundColor: v.swatch }}
                              />
                            ))}
                            <span className="ml-1 text-[11.5px] text-[#818996]">
                              {product.universal
                                ? 'Universal'
                                : selectedModel && product.compatibleModels.includes(selectedModel)
                                  ? selectedModel
                                  : `${product.compatibleModels.length} models`}
                            </span>
                            {discount > 0 && (
                              <span className="tabular hidden text-[11.5px] font-medium text-[#0B7A75] sm:inline">
                                · {discount}% off
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              if (!product.universal && !selectedModel) {
                                setActiveProduct(product);
                              } else {
                                handleAddToCart(
                                  product,
                                  currentVariant,
                                  product.universal ? 'Universal Fit' : selectedModel
                                );
                              }
                            }}
                            className="shrink-0 text-[12.5px] font-semibold text-[#12161C] underline decoration-[#CFD5DE] underline-offset-4 transition hover:text-[#0B7A75] hover:decoration-[#0B7A75]"
                          >
                            {!product.universal && !selectedModel ? 'Choose model' : 'Add to cart'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Architectural Hairline Brand Directory */}
        <section
          id="brands-directory"
          className="border-t border-[#E4E7EC] bg-[#F7F8FA] py-14 sm:py-16"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            <h2 className="font-display text-[24px] font-semibold text-[#12161C]">
              Browse by phone model
            </h2>
            <p className="mt-1 text-[13.5px] text-[#5A6270]">
              Select a brand below to jump straight to compatible covers and accessories.
            </p>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-b border-[#DCE1E8]">
              {PHONE_BRANDS.map((b) => {
                const isActive = b.id === expandedDirBrand;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setExpandedDirBrand(b.id)}
                    className={`border-b-2 pb-2.5 text-[13.5px] transition ${
                      isActive
                        ? 'border-[#12161C] font-semibold text-[#12161C]'
                        : 'border-transparent font-medium text-[#6E7785] hover:text-[#12161C]'
                    }`}
                  >
                    {b.name}
                    <span className="tabular ml-1.5 text-[11.5px] font-normal text-[#9AA2AF]">
                      {b.models.length}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-px bg-[#E4E7EC] sm:grid-cols-3 lg:grid-cols-4 border border-[#E4E7EC]">
              {dirBrand.models.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleSelectModelFromDirectory(dirBrand.id, m)}
                  className="flex items-center justify-between bg-white px-4 py-3.5 text-left text-[13px] font-medium text-[#12161C] transition hover:bg-[#0C1016] hover:text-white"
                >
                  <span>{m}</span>
                  <span className="text-[12px] opacity-40">→</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setSelectedBrandId(dirBrand.id);
                  setSelectedModel('');
                  scrollToCatalog();
                }}
                className="flex items-center justify-between bg-[#F2F3F5] px-4 py-3.5 text-left text-[13px] font-semibold text-[#0B7A75] transition hover:bg-[#E8F5F4]"
              >
                <span>All {dirBrand.name} items</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </section>

        {/* Retail Store & Dispatch Process — Solid Obsidian Navy */}
        <section id="about-store" className="bg-[#0C1016] py-14 text-white sm:py-16">
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <h2 className="font-display text-[26px] font-semibold leading-snug sm:text-[30px]">
                Run from {STORE_INFO.parentName} retail counters, shipped across India.
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-[#9AA5B4]">
                Every order is verified for handset compatibility, packed in-store with a GST
                invoice, and handed to courier partners with tracking updates.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={`https://wa.me/${STORE_INFO.whatsappNumber}?text=Hi%20Phone%20Planet%2C%20I%20need%20help%20choosing%20an%20accessory.`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center rounded-[2px] bg-white px-5 text-[13px] font-medium text-[#0C1016] transition hover:bg-[#EAEEF3]"
                >
                  WhatsApp support
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setTrackInitialId(orders[0]?.orderId);
                    setTrackOpen(true);
                  }}
                  className="inline-flex h-10 items-center rounded-[2px] border border-white/25 px-5 text-[13px] font-medium text-white transition hover:border-white/50 hover:bg-white/5"
                >
                  Track an order
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-7">
              {[
                {
                  num: '01',
                  title: 'Model check',
                  text: 'Buyers confirm their exact phone model before adding to cart to avoid wrong-fit returns.',
                },
                {
                  num: '02',
                  title: 'In-store packing',
                  text: 'Staff prints the GST bill and courier label straight from the admin order queue.',
                },
                {
                  num: '03',
                  title: 'Live courier tracking',
                  text: 'Tracking IDs go out over SMS and WhatsApp until doorstep delivery.',
                },
              ].map((step) => (
                <div key={step.num} className="border-t border-white/15 pt-4">
                  <span className="tabular text-[11.5px] font-medium text-[#35C6C0]">
                    {step.num}
                  </span>
                  <h3 className="mt-2 font-display text-[15px] font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#9AA5B4]">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="bg-[#080B10] text-[#9AA5B4]">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 px-5 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          <div>
            <BrandLogo tone="light" />
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-[#7C8797]">
              {STORE_INFO.tagline}
            </p>
            <p className="mt-3 text-[12px] text-[#5F6978]">{STORE_INFO.storeHours}</p>
          </div>

          <div>
            <h4 className="font-display text-[12.5px] font-semibold uppercase tracking-[0.06em] text-white">
              Shop
            </h4>
            <ul className="mt-3 space-y-2 text-[13px]">
              {CATEGORIES.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory(c.id);
                      scrollToCatalog();
                    }}
                    className="transition hover:text-white"
                  >
                    {c.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display text-[12.5px] font-semibold uppercase tracking-[0.06em] text-white">
              Support
            </h4>
            <ul className="mt-3 space-y-2 text-[13px]">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setTrackInitialId(orders[0]?.orderId);
                    setTrackOpen(true);
                  }}
                  className="transition hover:text-white"
                >
                  Track your order
                </button>
              </li>
              <li>Shipping policy</li>
              <li>Returns &amp; unboxing video</li>
              <li>Warranty terms</li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-[12.5px] font-semibold uppercase tracking-[0.06em] text-white">
              Store
            </h4>
            <ul className="mt-3 space-y-2 text-[13px]">
              <li>{STORE_INFO.parentName} (shop address pending)</li>
              <li className="tabular text-[#CBD5E1]">{STORE_INFO.phoneDisplay}</li>
              <li>{STORE_INFO.email}</li>
              <li className="text-[12px] text-[#5F6978]">{STORE_INFO.gstLabel}</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-5 py-4 text-[12px] text-[#5F6978] sm:flex-row sm:px-8">
            <p>© 2026 {STORE_INFO.parentName}.</p>
            <p>Demo preview — sample catalog, pincode &amp; checkout data</p>
          </div>
        </div>
      </footer>

      {toast && (
        <div className="animate-panel-fade fixed bottom-5 right-5 z-50 flex items-center gap-4 rounded-[2px] bg-[#0C1016] px-4 py-3 text-[13px] text-white shadow-xl">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => {
              setToast(null);
              setCartOpen(true);
            }}
            className="font-semibold text-[#35C6C0] hover:underline"
          >
            View cart
          </button>
        </div>
      )}

      <ProductModal
        product={activeProduct}
        activeModel={selectedModel}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveCartItem}
        onPlaceDemoOrder={handlePlaceDemoOrder}
        onOpenTrackOrder={(id) => {
          setTrackInitialId(id);
          setTrackOpen(true);
        }}
      />

      <TrackOrderModal
        open={trackOpen}
        orders={orders}
        initialOrderId={trackInitialId}
        onClose={() => setTrackOpen(false)}
      />
    </div>
  );
}
