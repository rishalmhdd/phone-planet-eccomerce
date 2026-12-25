import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  FileText,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Star,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { CartDrawer, CartItem } from './components/CartDrawer';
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

export default function App() {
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

  const heroProducts = [PRODUCTS[2], PRODUCTS[3], PRODUCTS[5]];

  return (
    <div className="min-h-screen bg-white text-[#111827]">
      {/* Single, clean sticky header — solid deep navy matching logo theme (no grid) */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A1018]/98 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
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

          {/* Quiet center navigation */}
          <nav className="hidden items-center gap-7 text-[13px] font-medium text-[#C5D0DC] lg:flex">
            <a href="#catalog-section" className="transition hover:text-white">
              Shop
            </a>
            <a href="#brands-directory" className="transition hover:text-white">
              Phone Models
            </a>
            <a href="#about-store" className="transition hover:text-white">
              Our Stores
            </a>
            <button
              type="button"
              onClick={() => {
                setTrackInitialId(orders[0]?.orderId);
                setTrackOpen(true);
              }}
              className="transition hover:text-white"
            >
              Track Order
            </button>
          </nav>

          {/* Compact Search + Cart */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="relative hidden w-60 md:block lg:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7D8DA1]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search model or item..."
                className="w-full rounded-md border border-white/12 bg-white/[0.06] py-1.5 pl-8 pr-7 text-[13px] text-white placeholder:text-[#7D8DA1] outline-none transition focus:border-[#2AC7C2]/70 focus:bg-white/[0.09]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7D8DA1] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              {searchQuery.trim().length >= 2 &&
                (searchSuggestions.models.length > 0 || searchSuggestions.products.length > 0) && (
                  <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-md border border-[#E5E7EB] bg-white shadow-xl">
                    {searchSuggestions.models.length > 0 && (
                      <div className="border-b border-[#F1F5F9] p-2">
                        <p className="px-2 pb-1 text-[11px] font-medium text-[#6B7280]">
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
                            className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-[13px] text-[#111827] hover:bg-[#F4F5F7]"
                          >
                            <span>{m.model}</span>
                            <span className="text-[11px] text-[#6B7280]">{m.brandName}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchSuggestions.products.length > 0 && (
                      <div className="p-2">
                        <p className="px-2 pb-1 text-[11px] font-medium text-[#6B7280]">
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
                            className="flex w-full items-center gap-2.5 rounded px-2 py-1.5 text-left hover:bg-[#F4F5F7]"
                          >
                            <img
                              src={p.variants[0].image}
                              alt=""
                              className="h-8 w-8 rounded bg-[#F4F5F7] object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[13px] font-medium text-[#111827]">
                                {p.name}
                              </p>
                              <p className="tabular text-[11px] text-[#525D6B]">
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
              onClick={() => {
                setTrackInitialId(orders[0]?.orderId);
                setTrackOpen(true);
              }}
              aria-label="Track order"
              className="rounded-md p-2 text-[#C5D0DC] transition hover:bg-white/10 hover:text-white lg:hidden"
            >
              <Truck className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open cart with ${cartCount} items`}
              className="inline-flex items-center gap-2 rounded-md bg-white px-3.5 py-2 text-[13px] font-medium text-[#0A1018] transition hover:bg-[#F1F5F9]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="tabular text-[12px] font-semibold text-[#525D6B]">
                ({cartCount})
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Search Row */}
        <div className="border-t border-white/10 px-4 py-2 md:hidden">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7D8DA1]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search phone model, cover or charger..."
              className="w-full rounded-md border border-white/12 bg-white/[0.06] py-2 pl-9 pr-3 text-[13px] text-white placeholder:text-[#7D8DA1] outline-none focus:border-[#2AC7C2]/70"
            />
          </div>
        </div>
      </header>

      <main id="top">
        {/* HERO — Clean solid deep navy surface (no grid, no gradient headline, no pill badge) */}
        <section className="bg-[#0A1018] text-white">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
            {/* Left Copy + Crisp White Model Finder */}
            <div className="lg:col-span-6">
              <h1 className="text-[34px] font-semibold leading-[1.12] tracking-[-0.03em] text-white sm:text-[44px] lg:text-[48px]">
                Mobile covers, chargers &amp; daily accessories.
              </h1>

              <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-[#A3B1C2]">
                Stocked at {STORE_INFO.parentName} retail stores and shipped across India by
                courier. Select your phone model below to view accessories that actually fit.
              </p>

              {/* Clean solid white finder box — bridges the dark hero and white store */}
              <div className="mt-7 max-w-xl rounded-md bg-white p-4 text-[#111827] shadow-lg shadow-black/20 sm:p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[#111827]">
                    Shop by your phone model
                  </span>
                  {(selectedBrandId || selectedModel) && (
                    <button
                      type="button"
                      onClick={clearModelFilter}
                      className="text-[12px] font-medium text-[#0E7C79] hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <select
                    aria-label="Select phone brand"
                    value={selectedBrandId}
                    onChange={(e) => {
                      setSelectedBrandId(e.target.value);
                      setSelectedModel('');
                    }}
                    className="rounded-md border border-[#D1D5DB] bg-white px-3 py-2.5 text-[13px] text-[#111827] outline-none transition focus:border-[#0A1018] sm:col-span-4"
                  >
                    <option value="">All Brands</option>
                    {PHONE_BRANDS.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Select phone model"
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    disabled={!selectedBrand}
                    className="rounded-md border border-[#D1D5DB] bg-white px-3 py-2.5 text-[13px] text-[#111827] outline-none transition focus:border-[#0A1018] disabled:bg-[#F9FAFB] disabled:text-[#9CA3AF] sm:col-span-5"
                  >
                    <option value="">
                      {selectedBrand ? 'Select model...' : 'Choose brand first'}
                    </option>
                    {selectedBrand?.models.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={scrollToCatalog}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#0A1018] px-4 py-2.5 text-[13px] font-medium text-white transition hover:bg-[#192435] sm:col-span-3"
                  >
                    Browse
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[12px] text-[#6B7280]">
                  <span>Popular:</span>
                  {[
                    { brandId: 'apple', model: 'iPhone 15 Pro' },
                    { brandId: 'samsung', model: 'Galaxy S24 Ultra' },
                    { brandId: 'oneplus', model: 'OnePlus 12R' },
                  ].map((item) => (
                    <button
                      key={item.model}
                      type="button"
                      onClick={() => handleSelectModelFromDirectory(item.brandId, item.model)}
                      className="rounded bg-[#F3F4F6] px-2 py-0.5 text-[#374151] transition hover:bg-[#E5E7EB] hover:text-[#111827]"
                    >
                      {item.model}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12px] text-[#94A3B8]">
                <span>Free delivery above ₹499</span>
                <span>Same-day dispatch before 4 PM</span>
                <span>GST invoice included</span>
              </div>
            </div>

            {/* Right: Clean studio photography cards with labels cleanly BELOW image */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-3.5">
                <button
                  type="button"
                  onClick={() => setActiveProduct(heroProducts[0])}
                  className="group col-span-7 overflow-hidden rounded-md bg-white text-left transition hover:shadow-xl"
                >
                  <div className="aspect-[4/4.05] overflow-hidden bg-[#F4F5F7]">
                    <img
                      src={heroProducts[0].variants[0].image}
                      alt={heroProducts[0].name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-[#111827]">
                    <span className="truncate text-[13px] font-medium">
                      {heroProducts[0].name}
                    </span>
                    <span className="tabular shrink-0 text-[13px] font-semibold">
                      {formatINR(heroProducts[0].price)}
                    </span>
                  </div>
                </button>

                <div className="col-span-5 flex flex-col gap-3.5">
                  {heroProducts.slice(1).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveProduct(item)}
                      className="group flex flex-1 flex-col overflow-hidden rounded-md bg-white text-left transition hover:shadow-xl"
                    >
                      <div className="flex-1 overflow-hidden bg-[#F4F5F7]">
                        <img
                          src={item.variants[0].image}
                          alt={item.name}
                          className="aspect-[1.45/1] h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2 px-3 py-2 text-[#111827]">
                        <span className="truncate text-[12px] font-medium">
                          {item.category === 'chargers' ? '65W GaN Charger' : 'ANC Earbuds'}
                        </span>
                        <span className="tabular shrink-0 text-[12px] font-semibold">
                          {formatINR(item.price)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quiet White Service Strip */}
        <section className="border-b border-[#E5E7EB] bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-y-4 px-4 py-5 sm:px-6 lg:grid-cols-4 lg:gap-8 lg:px-8">
            {[
              { icon: Truck, title: 'Pan-India Courier', sub: 'Tracked Delhivery & Shiprocket delivery' },
              { icon: FileText, title: 'GST Billing', sub: 'Tax invoice sent with every order' },
              { icon: ShieldCheck, title: 'Quality Checked', sub: 'Replacement cover for transit damage' },
              { icon: Store, title: 'Retail Backed', sub: `Direct from ${STORE_INFO.parentName} shops` },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-3">
                <item.icon className="h-4 w-4 shrink-0 text-[#0E7C79]" />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-[#111827]">{item.title}</p>
                  <p className="truncate text-[12px] text-[#6B7280]">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* STANDARD WHITE PRODUCT SHOWCASE SECTION */}
        <section id="catalog-section" className="bg-white py-14 sm:py-18">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 border-b border-[#E5E7EB] pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-[26px] font-semibold tracking-[-0.025em] text-[#111827] sm:text-[30px]">
                  {selectedModel
                    ? `Accessories for ${selectedModel}`
                    : selectedBrand
                      ? `${selectedBrand.name} Accessories`
                      : 'All Accessories'}
                </h2>
                <p className="mt-1 text-[14px] text-[#525D6B]">
                  {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'item' : 'items'} available for courier dispatch.
                </p>
              </div>

              <div className="relative w-fit">
                <select
                  aria-label="Sort products"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="appearance-none rounded-md border border-[#D1D5DB] bg-white py-2 pl-3 pr-8 text-[13px] font-medium text-[#111827] outline-none focus:border-[#0A1018]"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="discount">Biggest Discount</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
              </div>
            </div>

            {/* Clean Category Underline / Pill Strip */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
                {CATEGORIES.map((cat) => {
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`shrink-0 rounded-full px-4 py-1.5 text-[13px] font-medium transition ${
                        active
                          ? 'bg-[#0A1018] text-white'
                          : 'bg-[#F3F4F6] text-[#374151] hover:bg-[#E5E7EB]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              {(selectedModel || selectedBrand || searchQuery) && (
                <div className="flex flex-wrap items-center gap-2">
                  {(selectedModel || selectedBrand) && (
                    <button
                      type="button"
                      onClick={clearModelFilter}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F7F6] px-3 py-1 text-[12px] font-medium text-[#0E7C79]"
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      {selectedModel || selectedBrand?.name}
                      <X className="h-3 w-3" />
                    </button>
                  )}
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F4F6] px-3 py-1 text-[12px] font-medium text-[#111827]"
                    >
                      “{searchQuery}”
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Pure White Product Grid */}
            {filteredProducts.length === 0 ? (
              <div className="mt-10 rounded-md border border-dashed border-[#D1D5DB] py-16 text-center">
                <p className="text-[15px] font-medium text-[#111827]">
                  No products matched this filter.
                </p>
                <p className="mt-1 text-[13px] text-[#6B7280]">
                  Clear the phone model filter or view all categories.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    clearModelFilter();
                    setActiveCategory('all');
                    setSearchQuery('');
                  }}
                  className="mt-4 rounded-md bg-[#0A1018] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#192435]"
                >
                  View all accessories
                </button>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => {
                  const activeIdx = cardVariantIdx[product.id] ?? 0;
                  const currentVariant = product.variants[activeIdx] || product.variants[0];
                  const discount = getDiscountPercent(product.price, product.mrp);

                  return (
                    <article key={product.id} className="group flex flex-col bg-white">
                      <div className="relative overflow-hidden rounded-md bg-[#F4F5F7]">
                        <button
                          type="button"
                          onClick={() => setActiveProduct(product)}
                          className="block w-full text-left focus:outline-none"
                          aria-label={`View ${product.name}`}
                        >
                          <img
                            src={currentVariant.image}
                            alt={`${product.name} — ${currentVariant.name}`}
                            className="aspect-square w-full object-cover transition duration-500 ease-out group-hover:scale-[1.03]"
                          />
                        </button>

                        {discount > 0 && (
                          <span className="tabular pointer-events-none absolute right-3 top-3 rounded bg-white px-2 py-0.5 text-[11px] font-medium text-[#0E7C79] shadow-xs">
                            {discount}% off
                          </span>
                        )}
                      </div>

                      <div className="mt-4 flex flex-1 flex-col">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveProduct(product)}
                            className="text-left text-[15px] font-semibold text-[#111827] transition hover:text-[#0E7C79]"
                          >
                            {product.name}
                          </button>
                          <span className="tabular inline-flex shrink-0 items-center gap-1 text-[12px] text-[#525D6B]">
                            <Star className="h-3.5 w-3.5 fill-[#111827] text-[#111827]" />
                            {product.rating}
                          </span>
                        </div>

                        <p className="mt-1 text-[13px] text-[#6B7280]">{product.shortSubtitle}</p>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            {product.variants.map((v, idx) => (
                              <button
                                key={v.id}
                                type="button"
                                title={v.name}
                                aria-label={`Select ${v.name} finish`}
                                onClick={() =>
                                  setCardVariantIdx((prev) => ({ ...prev, [product.id]: idx }))
                                }
                                className={`h-4 w-4 rounded-full border transition ${
                                  idx === activeIdx
                                    ? 'border-[#111827] ring-1 ring-[#111827] ring-offset-2'
                                    : 'border-black/15 hover:border-[#111827]'
                                }`}
                                style={{ backgroundColor: v.swatch }}
                              />
                            ))}
                          </div>
                          <span className="text-[12px] text-[#6B7280]">
                            {product.universal
                              ? 'Universal fit'
                              : selectedModel && product.compatibleModels.includes(selectedModel)
                                ? `Fits ${selectedModel}`
                                : `${product.compatibleModels.length} models`}
                          </span>
                        </div>

                        <div className="mt-auto flex items-center justify-between pt-4">
                          <div className="flex items-baseline gap-2">
                            <span className="tabular text-[16px] font-semibold text-[#111827]">
                              {formatINR(product.price)}
                            </span>
                            <span className="tabular text-[13px] text-[#9CA3AF] line-through">
                              {formatINR(product.mrp)}
                            </span>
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
                            className="rounded-md border border-[#D1D5DB] bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#111827] transition hover:border-[#0A1018] hover:bg-[#0A1018] hover:text-white"
                          >
                            {!product.universal && !selectedModel ? 'Select Model' : 'Add to Cart'}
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

        {/* Clean Phone Brand Directory (inspired by maxbhi.com functionality) */}
        <section
          id="brands-directory"
          className="border-t border-[#E5E7EB] bg-[#F8F9FB] py-14 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-[#111827]">
              Browse by Phone Brand
            </h2>
            <p className="mt-1 text-[14px] text-[#525D6B]">
              Pick your phone to quickly filter compatible covers and accessories.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
              {PHONE_BRANDS.map((b) => {
                const isActive = b.id === expandedDirBrand;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setExpandedDirBrand(b.id)}
                    className={`rounded-md border px-3.5 py-3 text-left transition ${
                      isActive
                        ? 'border-[#0A1018] bg-[#0A1018] text-white'
                        : 'border-[#E5E7EB] bg-white text-[#111827] hover:border-[#9CA3AF]'
                    }`}
                  >
                    <p className="text-[13px] font-semibold">{b.name}</p>
                    <p
                      className={`tabular mt-0.5 text-[11px] ${
                        isActive ? 'text-[#94A3B8]' : 'text-[#6B7280]'
                      }`}
                    >
                      {b.models.length} models
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 rounded-md border border-[#E5E7EB] bg-white p-5">
              <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
                <h3 className="text-[13px] font-semibold text-[#111827]">
                  {dirBrand.name} models
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBrandId(dirBrand.id);
                    setSelectedModel('');
                    scrollToCatalog();
                  }}
                  className="text-[13px] font-medium text-[#0E7C79] hover:underline"
                >
                  View all {dirBrand.name}
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {dirBrand.models.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleSelectModelFromDirectory(dirBrand.id, m)}
                    className="rounded-md border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-[13px] font-medium text-[#111827] transition hover:border-[#0A1018] hover:bg-white"
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Simple, Human Retail Store Band — Solid Deep Navy */}
        <section id="about-store" className="bg-[#0A1018] py-14 text-white sm:py-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-5">
              <h2 className="text-[26px] font-semibold leading-snug tracking-[-0.02em] sm:text-[30px]">
                From {STORE_INFO.parentName} retail counters, now delivered across India.
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-[#A3B1C2]">
                Every order is model-checked, packed by our store staff, billed with GST, and
                shipped through verified courier partners. Questions before ordering? Message us
                directly on WhatsApp.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={`https://wa.me/${STORE_INFO.whatsappNumber}?text=Hi%20Phone%20Planet%2C%20I%20need%20help%20choosing%20an%20accessory.`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2.5 text-[13px] font-medium text-[#0A1018] transition hover:bg-[#F1F5F9]"
                >
                  <MessageCircle className="h-4 w-4 text-[#0E7C79]" />
                  WhatsApp Support
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setTrackInitialId(orders[0]?.orderId);
                    setTrackOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-md border border-white/20 px-4 py-2.5 text-[13px] font-medium text-white transition hover:border-white/40 hover:bg-white/5"
                >
                  <Truck className="h-4 w-4" />
                  Track an Order
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:col-span-7">
              {[
                {
                  step: '1',
                  title: 'Check your model',
                  text: 'Confirm the exact phone model before checkout so the right cover ships first time.',
                },
                {
                  step: '2',
                  title: 'Packed with GST bill',
                  text: 'Our team checks quality, packs securely, and generates your courier label & invoice.',
                },
                {
                  step: '3',
                  title: 'Tracked delivery',
                  text: 'Receive SMS and WhatsApp tracking updates until the package reaches your door.',
                },
              ].map((card) => (
                <div key={card.step} className="border-t border-white/15 pt-4">
                  <span className="tabular text-[12px] font-semibold text-[#2AC7C2]">
                    0{card.step}
                  </span>
                  <h3 className="mt-2 text-[15px] font-semibold text-white">{card.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#94A3B8]">{card.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="bg-[#070B11] text-[#94A3B8]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div>
            <BrandLogo tone="light" compact />
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-[#7D8DA1]">
              {STORE_INFO.tagline}
            </p>
            <p className="mt-3 text-[12px] text-[#64748B]">{STORE_INFO.storeHours}</p>
          </div>

          <div>
            <h4 className="text-[13px] font-semibold text-white">Shop</h4>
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
            <h4 className="text-[13px] font-semibold text-white">Help</h4>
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
                  Track Your Order
                </button>
              </li>
              <li>Shipping Policy</li>
              <li>Return &amp; Replacement</li>
              <li>Warranty Terms</li>
            </ul>
          </div>

          <div>
            <h4 className="text-[13px] font-semibold text-white">Store Details</h4>
            <ul className="mt-3 space-y-2 text-[13px]">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2AC7C2]" />
                <span>{STORE_INFO.parentName} (shop address to be updated)</span>
              </li>
              <li className="tabular text-[#CBD5E1]">{STORE_INFO.phoneDisplay}</li>
              <li>{STORE_INFO.email}</li>
              <li className="text-[12px] text-[#64748B]">{STORE_INFO.gstLabel}</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-[12px] text-[#64748B] sm:flex-row sm:px-6 lg:px-8">
            <p>© 2026 {STORE_INFO.parentName}. All rights reserved.</p>
            <p>Sample catalog &amp; checkout preview — Razorpay &amp; Shiprocket ready</p>
          </div>
        </div>
      </footer>

      {/* Subtle Add-to-Cart Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-md bg-[#0A1018] px-4 py-3 text-[13px] text-white shadow-xl animate-fade-in">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => {
              setToast(null);
              setCartOpen(true);
            }}
            className="font-semibold text-[#2AC7C2] hover:underline"
          >
            View Cart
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
