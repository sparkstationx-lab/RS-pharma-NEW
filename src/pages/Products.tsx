import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PHARMA_PRODUCTS,
  MANUFACTURER_DIVISIONS,
  THERAPEUTIC_CATEGORIES,
  DOSAGE_FORMS,
} from '../data/productData';
import {
  Search,
  ShieldCheck,
  ThermometerSnowflake,
  FileCheck2,
  Package,
  Building2,
  Tag,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  AlertCircle,
  X,
  SlidersHorizontal,
  LayoutGrid,
  List,
  RotateCcw,
  Check,
} from 'lucide-react';

const ITEMS_PER_PAGE = 24;

interface ProductsProps {
  onOpenQuoteModal?: (productName?: string) => void;
  onOpenMeetingModal?: () => void;
}

export const Products: React.FC<ProductsProps> = ({
  onOpenQuoteModal,
  onOpenMeetingModal,
}) => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [selectedMfg, setSelectedMfg] = useState('All Manufacturers');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedDosage, setSelectedDosage] = useState('All Forms');
  const [sortBy, setSortBy] = useState<'name' | 'mfg' | 'category' | 'price-asc' | 'price-desc'>('name');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedMfg, selectedCategory, selectedDosage, sortBy]);

  useEffect(() => {
    document.title = 'Pharmaceutical Products Catalog · RS Pharma India Private Limited';
    window.scrollTo(0, 0);
  }, []);

  // Prevent body scrolling when mobile filter drawer is open
  useEffect(() => {
    if (isMobileFilterOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileFilterOpen]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedMfg !== 'All Manufacturers') count++;
    if (selectedCategory !== 'All Categories') count++;
    if (selectedDosage !== 'All Forms') count++;
    if (search.trim()) count++;
    return count;
  }, [selectedMfg, selectedCategory, selectedDosage, search]);

  const resetFilters = () => {
    setSearch('');
    setSelectedMfg('All Manufacturers');
    setSelectedCategory('All Categories');
    setSelectedDosage('All Forms');
    setSortBy('name');
  };

  const filteredProducts = useMemo(() => {
    return PHARMA_PRODUCTS.filter((product) => {
      const query = search.trim().toLowerCase();
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.code.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        (product.strength && product.strength.toLowerCase().includes(query)) ||
        (product.mfg && product.mfg.toLowerCase().includes(query)) ||
        (product.division && product.division.toLowerCase().includes(query)) ||
        product.category.toLowerCase().includes(query);

      const matchesMfg =
        selectedMfg === 'All Manufacturers' ||
        (product.division && product.division.toLowerCase().includes(selectedMfg.toLowerCase())) ||
        (product.mfg && product.mfg.toLowerCase().includes(selectedMfg.toLowerCase()));

      const matchesCategory =
        selectedCategory === 'All Categories' || product.category === selectedCategory;

      const matchesDosage =
        selectedDosage === 'All Forms' || product.dosageForm === selectedDosage;

      return matchesSearch && matchesMfg && matchesCategory && matchesDosage;
    }).sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'mfg') return (a.mfg || '').localeCompare(b.mfg || '');
      if (sortBy === 'category') return a.category.localeCompare(b.category);
      const getNumPrice = (p: typeof a) => {
        const raw = p.price ?? p.mrp;
        if (typeof raw === 'number') return raw;
        if (typeof raw === 'string') {
          const num = parseFloat(raw.replace(/[^0-9.]/g, ''));
          return isNaN(num) ? null : num;
        }
        return null;
      };

      if (sortBy === 'price-asc' || sortBy === 'price-desc') {
        const pa = getNumPrice(a);
        const pb = getNumPrice(b);
        if (pa === null && pb === null) return a.name.localeCompare(b.name);
        if (pa === null) return 1;
        if (pb === null) return -1;
        return sortBy === 'price-asc' ? pa - pb : pb - pa;
      }
      return 0;
    });
  }, [search, selectedMfg, selectedCategory, selectedDosage, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = useMemo(
    () => filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE),
    [filteredProducts, startIndex]
  );

  const handlePageChange = (page: number) => {
    const next = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(next);
    window.scrollTo({ top: 320, behavior: 'smooth' });
  };

  const pageNumbers = useMemo(() => {
    const pages: (number | 'ellipsis')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (safePage > 3) pages.push('ellipsis');
      const start = Math.max(2, safePage - 1);
      const end = Math.min(totalPages - 1, safePage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (safePage < totalPages - 2) pages.push('ellipsis');
      pages.push(totalPages);
    }
    return pages;
  }, [safePage, totalPages]);

  const handleQuoteClick = (prodName: string) => {
    if (onOpenQuoteModal) {
      onOpenQuoteModal(prodName);
    }
  };

  return (
    <div className="flex-1 bg-[#FBFAF6] text-[#082F49] pb-12 sm:pb-0">
      {/* 1. Header Hero with Breadcrumb */}
      <section className="relative pt-6 pb-10 sm:pt-8 sm:pb-20 border-b border-[#BAE6FD]/60 bg-gradient-to-b from-[#F0F9FF] via-[#FBFAF6] to-[#FBFAF6]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 relative">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-4 sm:mb-6 flex items-center gap-2 text-xs font-mono-ui text-[#475569]">
            <Link to="/" className="hover:text-[#0284C7] transition-colors py-1">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
            <span className="text-[#0284C7] font-semibold" aria-current="page">
              Products
            </span>
          </nav>

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E0F2FE] border border-[#BAE6FD] text-[#0369A1] font-mono-ui text-[11px] sm:text-xs tracking-wider uppercase mb-4 sm:mb-5 font-semibold shadow-xs max-w-full">
              <ShieldCheck className="w-4 h-4 text-[#0284C7] shrink-0" />
              <span className="truncate">Hospital-Grade Formulations · CDSCO Lic. Wholesale-819-A</span>
            </div>

            <h1 className="font-editorial text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-[#082F49] leading-[1.15] mb-4 sm:mb-6">
              Critical Care, Hospital Injectables &amp; Specialty Formulations.
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-[#334155] leading-relaxed mb-6">
              Direct authorized distribution lines from premier pharmaceutical manufacturers including{' '}
              <strong className="text-[#0369A1] font-semibold">Mankind Pharma</strong>,{' '}
              <strong className="text-[#0369A1] font-semibold">Novo Medi Sciences</strong>,{' '}
              <strong className="text-[#0369A1] font-semibold">Dr. Reddy&apos;s Laboratories</strong>,{' '}
              <strong className="text-[#0369A1] font-semibold">R&apos;Keon Life Sciences</strong>,{' '}
              <strong className="text-[#0369A1] font-semibold">Concord Biotech (INCA)</strong>,{' '}
              <strong className="text-[#0369A1] font-semibold">Senores Pharmaceuticals</strong>, and{' '}
              <strong className="text-[#0369A1] font-semibold">Hetero Healthcare</strong>.
              All batches are released with authentic manufacturer Certificates of Analysis (CoAs) and GST tax invoices.
            </p>

            {/* Quality assurance badges */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 sm:gap-3 text-xs font-mono-ui text-[#0369A1]">
              <div className="flex items-center gap-2 bg-white px-3 sm:px-3.5 py-2 rounded-xl border border-[#BAE6FD] shadow-xs">
                <ThermometerSnowflake className="w-4 h-4 text-[#0284C7] shrink-0" />
                <span className="font-semibold text-[11px] sm:text-xs">2°C–8°C Active Cold-Chain Validated</span>
              </div>
              <div className="flex items-center gap-2 bg-white px-3 sm:px-3.5 py-2 rounded-xl border border-[#BAE6FD] shadow-xs">
                <FileCheck2 className="w-4 h-4 text-[#0284C7] shrink-0" />
                <span className="font-semibold text-[11px] sm:text-xs">100% Batch CoA Traceability</span>
              </div>
              <div className="flex items-center gap-2 bg-white px-3 sm:px-3.5 py-2 rounded-xl border border-[#BAE6FD] shadow-xs">
                <Building2 className="w-4 h-4 text-[#0284C7] shrink-0" />
                <span className="font-semibold text-[11px] sm:text-xs">Central Depot · Gwalior (M.P.)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Search & Multifaceted Filtering Matrix */}
      <section className="bg-white border-b border-[#BAE6FD]/70 sticky top-[60px] sm:top-[72px] z-30 shadow-xs">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-3 sm:py-5 space-y-3">
          {/* Main Search Input & Mobile Action Row */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-4">
            {/* Search Box */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#0284C7] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search formulations (e.g. Meropenem, Senocoline, Colistimethate)..."
                className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-[#BAE6FD] text-sm text-[#082F49] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/40 focus:border-[#0284C7] bg-[#F8FAFC] transition-all"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-[#082F49] rounded-md transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Mobile Controls: Filter Trigger + View Toggle + Sort */}
            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
              {/* Mobile Filter Button (Visible on mobile/tablet) */}
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(true)}
                className={`lg:hidden flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono-ui font-semibold transition-all cursor-pointer border ${
                  activeFilterCount > 0
                    ? 'bg-[#0284C7] text-white border-[#0284C7] shadow-xs'
                    : 'bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD] hover:bg-[#E0F2FE]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center w-4 h-4 text-[10px] rounded-full bg-white text-[#0284C7] font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* View Mode Toggle: Grid vs Compact List */}
              <div className="inline-flex items-center p-0.5 bg-[#F1F5F9] border border-slate-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  title="Grid View"
                  aria-label="Grid View"
                  className={`p-1.5 rounded-md transition-all cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-white text-[#0284C7] shadow-2xs'
                      : 'text-[#64748B] hover:text-[#082F49]'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  title="Compact List View"
                  aria-label="Compact List View"
                  className={`p-1.5 rounded-md transition-all cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-white text-[#0284C7] shadow-2xs'
                      : 'text-[#64748B] hover:text-[#082F49]'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              {/* Sort By Select Dropdown */}
              <div className="flex items-center gap-1.5 text-xs font-mono-ui text-[#475569]">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  aria-label="Sort products by"
                  className="bg-[#F8FAFC] border border-[#BAE6FD] rounded-xl px-2.5 py-2 text-xs text-[#082F49] focus:outline-none focus:ring-1 focus:ring-[#0284C7] font-medium cursor-pointer"
                >
                  <option value="name">Sort: Name (A-Z)</option>
                  <option value="mfg">Sort: Manufacturer</option>
                  <option value="category">Sort: Category</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>

              {/* Count Indicator (Desktop) */}
              <div className="hidden sm:block text-xs font-mono-ui text-[#0369A1] font-semibold bg-[#E0F2FE] px-3 py-2 rounded-xl border border-[#BAE6FD] whitespace-nowrap">
                {filteredProducts.length} Product{filteredProducts.length !== 1 ? 's' : ''}
              </div>
            </div>
          </div>

          {/* Quick-Scroll Therapeutic Category Ribbon (Accessible on all devices, touch-friendly) */}
          <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 text-xs font-mono-ui scroll-smooth touch-pan-x">
              <span className="text-[#64748B] mr-1 shrink-0 hidden md:inline text-[11px]">
                Area:
              </span>
              {THERAPEUTIC_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg shrink-0 transition-all cursor-pointer text-xs whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#082F49] text-white font-semibold shadow-xs'
                      : 'bg-[#F8FAFC] text-[#475569] hover:bg-[#E0F2FE] border border-[#BAE6FD]/70'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Desktop Filter Rows: Dosage & Manufacturer (Hidden on small mobile to preserve vertical space, handled via Filter Drawer) */}
          <div className="hidden lg:block space-y-2 pt-2 border-t border-[#BAE6FD]/40">
            {/* Dosage Form Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 text-xs font-mono-ui">
              <span className="text-[#64748B] mr-1 shrink-0 text-[11px]">Dosage Form:</span>
              {DOSAGE_FORMS.map((form) => (
                <button
                  key={form}
                  onClick={() => setSelectedDosage(form)}
                  className={`px-2.5 py-1 rounded-md shrink-0 transition-all cursor-pointer text-xs ${
                    selectedDosage === form
                      ? 'bg-[#0284C7] text-white font-semibold shadow-xs'
                      : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                  }`}
                >
                  {form}
                </button>
              ))}
            </div>

            {/* Manufacturer Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 text-xs font-mono-ui">
              <span className="text-[#64748B] mr-1 shrink-0 text-[11px]">Manufacturer:</span>
              {MANUFACTURER_DIVISIONS.map((mfg) => (
                <button
                  key={mfg}
                  onClick={() => setSelectedMfg(mfg)}
                  className={`px-2.5 py-1 rounded-md shrink-0 transition-all cursor-pointer text-xs whitespace-nowrap ${
                    selectedMfg === mfg
                      ? 'bg-[#0369A1] text-white font-semibold'
                      : 'bg-white text-[#0369A1] hover:bg-[#E0F2FE] border border-[#BAE6FD]'
                  }`}
                >
                  {mfg}
                </button>
              ))}
            </div>
          </div>

          {/* Active Filter Badges Strip (Quick Dismissal for Touch) */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs font-mono-ui">
              <span className="text-[#64748B] text-[11px]">Active:</span>

              {search.trim() && (
                <button
                  onClick={() => setSearch('')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD] hover:bg-[#BAE6FD] transition-colors"
                >
                  <span>Query: "{search}"</span>
                  <X className="w-3 h-3" />
                </button>
              )}

              {selectedCategory !== 'All Categories' && (
                <button
                  onClick={() => setSelectedCategory('All Categories')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD] hover:bg-[#BAE6FD] transition-colors"
                >
                  <span>{selectedCategory}</span>
                  <X className="w-3 h-3" />
                </button>
              )}

              {selectedMfg !== 'All Manufacturers' && (
                <button
                  onClick={() => setSelectedMfg('All Manufacturers')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD] hover:bg-[#BAE6FD] transition-colors"
                >
                  <span>{selectedMfg}</span>
                  <X className="w-3 h-3" />
                </button>
              )}

              {selectedDosage !== 'All Forms' && (
                <button
                  onClick={() => setSelectedDosage('All Forms')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD] hover:bg-[#BAE6FD] transition-colors"
                >
                  <span>{selectedDosage}</span>
                  <X className="w-3 h-3" />
                </button>
              )}

              <button
                onClick={resetFilters}
                className="text-[#0284C7] hover:underline text-[11px] font-semibold flex items-center gap-1 px-2 py-1 ml-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset All</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 3. Products List View / Grid */}
      <section className="py-8 sm:py-14">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          {/* Mobile Product Count & Active Status */}
          <div className="flex items-center justify-between text-xs font-mono-ui text-[#475569] mb-4 sm:hidden">
            <span>
              Showing <strong className="text-[#082F49]">{filteredProducts.length}</strong> formulations
            </span>
            {activeFilterCount > 0 && (
              <button onClick={resetFilters} className="text-[#0284C7] underline font-semibold">
                Clear all filters
              </button>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-[#BAE6FD] rounded-2xl p-8 sm:p-12 text-center max-w-md mx-auto my-8 sm:my-12 shadow-xs">
              <AlertCircle className="w-12 h-12 text-[#0284C7] mx-auto mb-4" />
              <h3 className="font-editorial text-2xl font-bold text-[#082F49] mb-2">No matching formulations</h3>
              <p className="text-sm text-[#475569] mb-6 leading-relaxed">
                We couldn't find any products matching your current search and filter criteria.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-mono-ui font-semibold px-5 py-3 rounded-xl transition-colors cursor-pointer shadow-xs min-h-[44px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Filters</span>
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            /* ================= GRID VIEW ================= */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
              {paginatedProducts.map((product) => (
                <div
                  key={product.id}
                  onClick={() => navigate(`/products/${product.id}`)}
                  className="bg-white border border-[#BAE6FD] rounded-2xl p-4 sm:p-5 shadow-xs hover:border-[#0284C7] hover:shadow-lg transition-all duration-200 flex flex-col justify-between group cursor-pointer active:scale-[0.99] touch-manipulation"
                >
                  <div>
                    {/* Image & Division Tag */}
                    <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#F0F9FF] mb-3 sm:mb-3.5 border border-[#BAE6FD]/60 relative">
                      <img
                        src={product.image || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=80'}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                      {product.division && (
                        <span className="absolute bottom-2 left-2 bg-[#082F49]/90 backdrop-blur-xs text-white text-[10px] font-mono-ui px-2 py-0.5 rounded uppercase tracking-wider font-semibold">
                          {product.division}
                        </span>
                      )}
                      {product.storageConditions?.toLowerCase().includes('2°c') && (
                        <span className="absolute top-2 right-2 bg-sky-500/90 text-white text-[10px] font-mono-ui px-1.5 py-0.5 rounded flex items-center gap-1 font-semibold">
                          <ThermometerSnowflake className="w-3 h-3" />
                          2°C–8°C
                        </span>
                      )}
                    </div>

                    {/* Category & Code */}
                    <div className="flex items-center justify-between text-[11px] font-mono-ui mb-1.5 gap-2">
                      <span className="text-[#0284C7] font-bold uppercase tracking-wider truncate">
                        {product.category}
                      </span>
                      <span className="text-[#64748B] bg-slate-100 px-1.5 py-0.5 rounded text-[10px] shrink-0 font-medium">
                        {product.code}
                      </span>
                    </div>

                    {/* Brand Name */}
                    <h3 className="font-editorial text-lg sm:text-xl font-bold text-[#082F49] leading-snug mb-1.5 group-hover:text-[#0284C7] transition-colors">
                      {product.name}
                    </h3>

                    {/* Generic / Description */}
                    <p className="text-xs text-[#475569] leading-relaxed mb-3 line-clamp-2 sm:line-clamp-3">
                      {product.description}
                    </p>

                    {/* Strength & Packaging Chips */}
                    <div className="space-y-1.5 mb-3.5 text-xs font-mono-ui">
                      {product.strength && (
                        <div className="flex items-start gap-2 bg-[#F0F9FF] p-2 rounded-lg border border-[#BAE6FD]/40 text-[#0369A1]">
                          <Tag className="w-3.5 h-3.5 text-[#0284C7] shrink-0 mt-0.5" />
                          <span className="font-medium text-[11px] leading-tight">{product.strength}</span>
                        </div>
                      )}

                      {product.packaging && (
                        <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200/60 text-[#475569]">
                          <Package className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                          <span className="text-[11px] truncate">{product.packaging}</span>
                        </div>
                      )}

                      {product.mfg && (
                        <div className="flex items-center gap-2 text-[#64748B] text-[11px] px-1">
                          <Building2 className="w-3 h-3 text-[#0284C7] shrink-0" />
                          <span className="truncate">{product.mfg}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Pricing & Inquiry Action Bottom Row */}
                  <div className="pt-3 border-t border-[#BAE6FD]/70 flex items-center justify-between gap-2 mt-auto">
                    <div>
                      {product.mrp && (
                        <div className="text-[11px] font-mono-ui">
                          <span className="text-[#64748B] block text-[10px]">
                            MRP: ₹{product.mrp}
                          </span>
                          {product.price && (
                            <span className="text-emerald-700 font-bold text-xs">
                              B2B: ₹{product.price}
                            </span>
                          )}
                        </div>
                      )}
                      {!product.mrp && (
                        <span className="text-xs font-mono-ui text-[#0369A1] font-semibold">
                          Tender Rate
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="hidden sm:inline text-[#0284C7] group-hover:translate-x-0.5 transition-transform text-xs font-mono-ui font-bold">
                        Details →
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuoteClick(product.name);
                        }}
                        className="inline-flex items-center justify-center gap-1 bg-[#E0F2FE] hover:bg-[#0284C7] text-[#0284C7] hover:text-white font-semibold text-xs px-3 py-2 min-h-[40px] sm:min-h-0 rounded-xl transition-all cursor-pointer font-mono-ui active:scale-95 shadow-2xs"
                      >
                        <span>Quote</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* ================= COMPACT LIST VIEW ================= */
            <div className="space-y-3">
              {paginatedProducts.map((product) => (
                <div
                  key={product.id}
                  onClick={() => navigate(`/products/${product.id}`)}
                  className="bg-white border border-[#BAE6FD] rounded-xl p-3 sm:p-4 shadow-xs hover:border-[#0284C7] hover:shadow-md transition-all duration-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 group cursor-pointer active:scale-[0.99] touch-manipulation"
                >
                  {/* Left: Thumbnail & Essential Product Details */}
                  <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden bg-[#F0F9FF] border border-[#BAE6FD]/60 shrink-0 relative">
                      <img
                        src={product.image || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200&auto=format&fit=crop&q=80'}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        loading="lazy"
                      />
                      {product.storageConditions?.toLowerCase().includes('2°c') && (
                        <div className="absolute top-1 right-1 bg-sky-500 text-white p-0.5 rounded" title="Cold-Chain">
                          <ThermometerSnowflake className="w-2.5 h-2.5" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] sm:text-[11px] font-mono-ui mb-1">
                        <span className="text-[#0284C7] font-bold uppercase tracking-wider">
                          {product.category}
                        </span>
                        <span className="text-[#94A3B8]">·</span>
                        <span className="text-[#64748B]">{product.code}</span>
                        {product.division && (
                          <>
                            <span className="text-[#94A3B8]">·</span>
                            <span className="text-[#082F49] font-medium">{product.division}</span>
                          </>
                        )}
                      </div>

                      <h3 className="font-editorial text-base sm:text-lg font-bold text-[#082F49] leading-tight mb-1 group-hover:text-[#0284C7] transition-colors truncate">
                        {product.name}
                      </h3>

                      <p className="text-xs text-[#475569] line-clamp-1 mb-1.5">
                        {product.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-ui text-[#334155]">
                        {product.strength && (
                          <span className="bg-[#F0F9FF] text-[#0369A1] px-2 py-0.5 rounded border border-[#BAE6FD]/40 font-medium">
                            {product.strength}
                          </span>
                        )}
                        {product.packaging && (
                          <span className="bg-slate-100 text-[#475569] px-2 py-0.5 rounded truncate max-w-[160px] sm:max-w-none">
                            {product.packaging}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Commercial Pricing & Direct Actions */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#BAE6FD]/50 shrink-0">
                    <div className="text-left sm:text-right font-mono-ui">
                      {product.price ? (
                        <div>
                          <span className="text-emerald-700 font-bold text-sm block">
                            ₹{product.price}
                          </span>
                          {product.mrp && (
                            <span className="text-[#94A3B8] text-[10px] block">
                              MRP ₹{product.mrp}
                            </span>
                          )}
                        </div>
                      ) : product.mrp ? (
                        <div>
                          <span className="text-[#082F49] font-bold text-sm block">
                            MRP ₹{product.mrp}
                          </span>
                          <span className="text-[#64748B] text-[10px] block">
                            Institutional Rate
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-[#0369A1] font-semibold">Tender Rate</span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuoteClick(product.name);
                        }}
                        className="inline-flex items-center justify-center gap-1 bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-xs px-3.5 py-2 min-h-[40px] rounded-xl transition-all cursor-pointer font-mono-ui active:scale-95 shadow-xs"
                      >
                        <span>Quote</span>
                      </button>
                      <span className="text-[#0284C7] text-xs font-mono-ui font-semibold hidden md:inline group-hover:translate-x-0.5 transition-transform">
                        Details →
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {filteredProducts.length > ITEMS_PER_PAGE && (
            <div className="mt-8 sm:mt-10 pt-6 border-t border-[#BAE6FD]/70 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-xs font-mono-ui text-[#475569]">
                Showing{' '}
                <strong className="text-[#082F49]">
                  {startIndex + 1}–{Math.min(startIndex + ITEMS_PER_PAGE, filteredProducts.length)}
                </strong>{' '}
                of <strong className="text-[#082F49]">{filteredProducts.length}</strong> formulations
              </p>

              <nav aria-label="Catalog pagination" className="flex items-center gap-1.5 flex-wrap justify-center">
                <button
                  type="button"
                  onClick={() => handlePageChange(safePage - 1)}
                  disabled={safePage === 1}
                  className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] rounded-xl border border-[#BAE6FD] bg-white text-xs font-mono-ui font-semibold text-[#0369A1] hover:bg-[#F0F9FF] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>

                {pageNumbers.map((item, idx) =>
                  item === 'ellipsis' ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className="px-2 text-xs font-mono-ui text-[#64748B] select-none"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => handlePageChange(item)}
                      aria-current={safePage === item ? 'page' : undefined}
                      className={`min-w-[38px] min-h-[40px] px-2.5 py-2 rounded-xl text-xs font-mono-ui font-semibold transition-all cursor-pointer ${
                        safePage === item
                          ? 'bg-[#0284C7] text-white shadow-xs'
                          : 'bg-white text-[#334155] border border-[#BAE6FD]/80 hover:bg-[#F0F9FF] hover:text-[#0284C7]'
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}

                <button
                  type="button"
                  onClick={() => handlePageChange(safePage + 1)}
                  disabled={safePage === totalPages}
                  className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] rounded-xl border border-[#BAE6FD] bg-white text-xs font-mono-ui font-semibold text-[#0369A1] hover:bg-[#F0F9FF] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </nav>
            </div>
          )}
        </div>
      </section>

      {/* 4. Sourcing & Regulatory Assurance Banner */}
      <section className="py-10 sm:py-16 bg-[#F0F9FF] border-t border-b border-[#BAE6FD]/70">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="flex items-start gap-3.5 sm:gap-4 bg-white/60 sm:bg-transparent p-4 sm:p-0 rounded-2xl border sm:border-0 border-[#BAE6FD]/50">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white border border-[#BAE6FD] text-[#0284C7] flex items-center justify-center shrink-0 shadow-xs">
                <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h4 className="font-editorial text-base sm:text-lg font-bold text-[#082F49] mb-1">
                  CDSCO Licensed Wholesale
                </h4>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Operating under Wholesale License Wholesale-819-A (Form 20B/21B). Strict B2B supply exclusively to licensed hospital pharmacies and registered institutions.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 sm:gap-4 bg-white/60 sm:bg-transparent p-4 sm:p-0 rounded-2xl border sm:border-0 border-[#BAE6FD]/50">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white border border-[#BAE6FD] text-[#0284C7] flex items-center justify-center shrink-0 shadow-xs">
                <ThermometerSnowflake className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h4 className="font-editorial text-base sm:text-lg font-bold text-[#082F49] mb-1">
                  Active 2°C–8°C Cold-Chain
                </h4>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Calibrated temperature data loggers inside insulated thermal shippers. End-to-end telemetry monitored from Gwalior Depot to final receiving dock.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 sm:gap-4 bg-white/60 sm:bg-transparent p-4 sm:p-0 rounded-2xl border sm:border-0 border-[#BAE6FD]/50">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white border border-[#BAE6FD] text-[#0284C7] flex items-center justify-center shrink-0 shadow-xs">
                <FileCheck2 className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h4 className="font-editorial text-base sm:text-lg font-bold text-[#082F49] mb-1">
                  Batch Release &amp; CoA
                </h4>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Every consignment travels with authentic manufacturer analytical release certificates, test documentation, and GST-compliant invoices.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Institutional Tender CTA */}
      <section className="py-12 sm:py-20 bg-gradient-to-r from-[#0369A1] via-[#0284C7] to-[#0369A1] text-white">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[#E0F2FE] font-mono-ui text-xs tracking-wider uppercase mb-4 border border-white/20">
              <Sparkles className="w-3.5 h-3.5" />
              Institutional Procurement Inquiries
            </span>
            <h2 className="font-editorial text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-3 sm:mb-4">
              Need formulary rates or bulk institutional quotes?
            </h2>
            <p className="text-sm sm:text-base lg:text-lg text-white/90 leading-relaxed mb-6 sm:mb-8">
              Send our commercial desk your required molecule list, monthly volume, and hospital delivery destination.
              We provide authorized pricing, batch release schedules, and compliance dossiers inside 24 hours.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => handleQuoteClick('')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-[#0369A1] hover:bg-[#F0F9FF] font-semibold px-6 py-3.5 rounded-xl transition-all cursor-pointer shadow-md font-mono-ui text-sm min-h-[46px]"
              >
                <span>Submit Institutional RFP / Quote</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {onOpenMeetingModal && (
                <button
                  type="button"
                  onClick={onOpenMeetingModal}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0284C7]/40 hover:bg-[#0284C7]/60 text-white font-medium px-5 py-3.5 rounded-xl border border-white/30 transition-all cursor-pointer font-mono-ui text-sm min-h-[46px]"
                >
                  <span>Book Consultation with Director</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================= MOBILE FILTER DRAWER / MODAL ================= */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-[#082F49]/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileFilterOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Sheet */}
          <div className="relative ml-auto w-full max-w-sm bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-200">
            {/* Drawer Header */}
            <div className="px-5 py-4 border-b border-[#BAE6FD] flex items-center justify-between bg-[#F8FAFC]">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#0284C7]" />
                <h3 className="font-editorial text-lg font-bold text-[#082F49]">
                  Filter Formulations
                </h3>
                {activeFilterCount > 0 && (
                  <span className="bg-[#0284C7] text-white text-[10px] font-mono-ui font-bold px-2 py-0.5 rounded-full">
                    {activeFilterCount} Active
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                aria-label="Close filters"
                className="p-2 text-[#64748B] hover:text-[#082F49] rounded-lg transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Sort By */}
              <div>
                <label className="text-xs font-mono-ui uppercase tracking-wider text-[#0284C7] font-bold block mb-2.5">
                  Sort Order
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full bg-[#F8FAFC] border border-[#BAE6FD] rounded-xl px-3 py-2.5 text-xs text-[#082F49] font-medium font-mono-ui focus:ring-1 focus:ring-[#0284C7] focus:outline-none cursor-pointer"
                >
                  <option value="name">Product Name (A-Z)</option>
                  <option value="mfg">Manufacturer</option>
                  <option value="category">Therapeutic Category</option>
                  <option value="price-asc">Price (Lowest First)</option>
                  <option value="price-desc">Price (Highest First)</option>
                </select>
              </div>

              {/* Dosage Form */}
              <div>
                <label className="text-xs font-mono-ui uppercase tracking-wider text-[#0284C7] font-bold block mb-2.5">
                  Dosage Form
                </label>
                <div className="flex flex-wrap gap-2">
                  {DOSAGE_FORMS.map((form) => {
                    const isSelected = selectedDosage === form;
                    return (
                      <button
                        key={form}
                        type="button"
                        onClick={() => setSelectedDosage(form)}
                        className={`text-xs font-mono-ui px-3 py-2 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-[#0284C7] text-white border-[#0284C7] font-semibold shadow-xs'
                            : 'bg-[#F8FAFC] text-[#475569] border-[#BAE6FD]/70 hover:bg-[#E0F2FE]'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                        <span>{form}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Manufacturer / Division */}
              <div>
                <label className="text-xs font-mono-ui uppercase tracking-wider text-[#0284C7] font-bold block mb-2.5">
                  Manufacturer / Division
                </label>
                <div className="flex flex-col gap-1.5">
                  {MANUFACTURER_DIVISIONS.map((mfg) => {
                    const isSelected = selectedMfg === mfg;
                    return (
                      <button
                        key={mfg}
                        type="button"
                        onClick={() => setSelectedMfg(mfg)}
                        className={`text-xs font-mono-ui px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-[#0369A1] text-white border-[#0369A1] font-semibold shadow-xs'
                            : 'bg-[#F8FAFC] text-[#334155] border-[#BAE6FD]/60 hover:bg-[#E0F2FE]'
                        }`}
                      >
                        <span className="truncate">{mfg}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Therapeutic Category */}
              <div>
                <label className="text-xs font-mono-ui uppercase tracking-wider text-[#0284C7] font-bold block mb-2.5">
                  Therapeutic Category
                </label>
                <div className="flex flex-col gap-1.5">
                  {THERAPEUTIC_CATEGORIES.map((cat) => {
                    const isSelected = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`text-xs font-mono-ui px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-[#082F49] text-white border-[#082F49] font-semibold shadow-xs'
                            : 'bg-[#F8FAFC] text-[#334155] border-[#BAE6FD]/60 hover:bg-[#E0F2FE]'
                        }`}
                      >
                        <span className="truncate">{cat}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Drawer Sticky Footer with Reset & Apply */}
            <div className="p-4 border-t border-[#BAE6FD] bg-[#F8FAFC] flex items-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-[#BAE6FD] text-[#0369A1] hover:bg-white text-xs font-mono-ui font-semibold transition-colors cursor-pointer min-h-[44px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All</span>
              </button>

              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-mono-ui font-semibold transition-colors cursor-pointer shadow-md min-h-[44px]"
              >
                <span>View {filteredProducts.length} Results</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
