'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { FiSearch, FiFilter, FiX } from 'react-icons/fi';
import VehicleCard from '@/components/VehicleCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import api from '@/lib/api';

export default function VehicleListing({ title, defaultType = '', hideTypeFilter = false }) {
  const searchParams = useSearchParams();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    type: defaultType || searchParams.get('type') || '',
    transmission: '',
    fuelType: '',
    sort: 'newest',
    page: 1,
  });

  useEffect(() => {
    const fetchVehicles = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (filters.search) params.set('search', filters.search);
        if (filters.type) params.set('type', filters.type);
        if (filters.transmission) params.set('transmission', filters.transmission);
        if (filters.fuelType) params.set('fuelType', filters.fuelType);
        if (filters.sort) params.set('sort', filters.sort);
        params.set('page', filters.page);
        params.set('limit', '12');

        const res = await api.get(`/vehicles?${params.toString()}`);
        setVehicles(res.data.data);
        setPagination(res.data.pagination);
      } catch {
        setVehicles([]);
      } finally {
        setLoading(false);
      }
    };

    fetchVehicles();
  }, [filters]);

  const clearFilters = () => {
    setFilters({ search: '', type: defaultType, transmission: '', fuelType: '', sort: 'newest', page: 1 });
  };

  const hasActiveFilters = (filters.type && filters.type !== defaultType) || filters.transmission || filters.fuelType || filters.search;

  const FilterSelect = ({ label, value, onChange, options }) => (
    <div>
      <label className="block text-xs text-white/50 mb-1.5">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input-field text-sm !py-2.5 bg-nepal-900 appearance-none cursor-pointer"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="section-padding py-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl lg:text-4xl font-bold mb-2">{title || 'Our Vehicles'}</h1>
        <p className="text-white/50">
          {pagination.total || 0} {title ? title.toLowerCase() : 'vehicles'} available for rent
        </p>
      </motion.div>

      {/* Search + Filter Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass p-4 mb-8"
      >
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
            <input
              type="text"
              placeholder="Search..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              className="input-field pl-11"
            />
          </div>

          {/* Desktop filters */}
          <div className="hidden lg:flex items-center gap-3">
            {!hideTypeFilter && (
              <FilterSelect
                label="Type"
                value={filters.type}
                onChange={(v) => setFilters({ ...filters, type: v, page: 1 })}
                options={[
                  { value: '', label: 'All Types' },
                  { value: 'car', label: 'Cars' },
                  { value: 'bike', label: 'Bikes' },
                  { value: 'jeep', label: 'Jeeps' },
                ]}
              />
            )}
            <FilterSelect
              label="Transmission"
              value={filters.transmission}
              onChange={(v) => setFilters({ ...filters, transmission: v, page: 1 })}
              options={[
                { value: '', label: 'Any' },
                { value: 'automatic', label: 'Automatic' },
                { value: 'manual', label: 'Manual' },
              ]}
            />
            <FilterSelect
              label="Fuel"
              value={filters.fuelType}
              onChange={(v) => setFilters({ ...filters, fuelType: v, page: 1 })}
              options={[
                { value: '', label: 'Any' },
                { value: 'petrol', label: 'Petrol' },
                { value: 'diesel', label: 'Diesel' },
                { value: 'electric', label: 'Electric' },
              ]}
            />
            <FilterSelect
              label="Sort"
              value={filters.sort}
              onChange={(v) => setFilters({ ...filters, sort: v, page: 1 })}
              options={[
                { value: 'newest', label: 'Newest' },
                { value: 'price_asc', label: 'Price ↑' },
                { value: 'price_desc', label: 'Price ↓' },
                { value: 'rating', label: 'Top Rated' },
              ]}
            />
          </div>

          {/* Mobile filter toggle */}
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="lg:hidden btn-outline flex items-center justify-center gap-2 !py-2.5"
          >
            <FiFilter size={16} />
            Filters
          </button>
        </div>

        {/* Mobile filters dropdown */}
        {filtersOpen && (
          <div className="lg:hidden grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/10">
            {!hideTypeFilter && (
              <FilterSelect
                label="Type"
                value={filters.type}
                onChange={(v) => setFilters({ ...filters, type: v, page: 1 })}
                options={[
                  { value: '', label: 'All Types' },
                  { value: 'car', label: 'Cars' },
                  { value: 'bike', label: 'Bikes' },
                  { value: 'jeep', label: 'Jeeps' },
                ]}
              />
            )}
            <FilterSelect
              label="Transmission"
              value={filters.transmission}
              onChange={(v) => setFilters({ ...filters, transmission: v, page: 1 })}
              options={[
                { value: '', label: 'Any' },
                { value: 'automatic', label: 'Automatic' },
                { value: 'manual', label: 'Manual' },
              ]}
            />
            <FilterSelect
              label="Fuel"
              value={filters.fuelType}
              onChange={(v) => setFilters({ ...filters, fuelType: v, page: 1 })}
              options={[
                { value: '', label: 'Any' },
                { value: 'petrol', label: 'Petrol' },
                { value: 'diesel', label: 'Diesel' },
                { value: 'electric', label: 'Electric' },
              ]}
            />
            <FilterSelect
              label="Sort"
              value={filters.sort}
              onChange={(v) => setFilters({ ...filters, sort: v, page: 1 })}
              options={[
                { value: 'newest', label: 'Newest' },
                { value: 'price_asc', label: 'Price ↑' },
                { value: 'price_desc', label: 'Price ↓' },
                { value: 'rating', label: 'Top Rated' },
              ]}
            />
          </div>
        )}

        {/* Active filter pills */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-white/10">
            <span className="text-xs text-white/40">Active:</span>
            {filters.type && filters.type !== defaultType && (
              <span className="badge bg-blue-500/20 text-blue-300 gap-1">
                {filters.type}
                <FiX className="cursor-pointer" size={12} onClick={() => setFilters({ ...filters, type: defaultType, page: 1 })} />
              </span>
            )}
            {filters.transmission && (
              <span className="badge bg-purple-500/20 text-purple-300 gap-1">
                {filters.transmission}
                <FiX className="cursor-pointer" size={12} onClick={() => setFilters({ ...filters, transmission: '', page: 1 })} />
              </span>
            )}
            {filters.fuelType && (
              <span className="badge bg-emerald-500/20 text-emerald-300 gap-1">
                {filters.fuelType}
                <FiX className="cursor-pointer" size={12} onClick={() => setFilters({ ...filters, fuelType: '', page: 1 })} />
              </span>
            )}
            <button onClick={clearFilters} className="text-xs text-white/70 hover:text-white/60 ml-2">
              Clear all
            </button>
          </div>
        )}
      </motion.div>

      {/* Results */}
      {loading ? (
        <div className="py-20">
          <LoadingSpinner size="lg" text="Loading..." />
        </div>
      ) : vehicles.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-xl text-white/50 mb-4">No vehicles found</p>
          <button onClick={clearFilters} className="btn-outline">
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {vehicles.map((v, i) => (
              <VehicleCard key={v._id} vehicle={v} index={i} />
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-10">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setFilters({ ...filters, page: p })}
                  className={`w-10 h-10 rounded-lg text-sm font-medium transition-all ${
                    p === pagination.page
                      ? 'bg-white text-black'
                      : 'bg-white/5 text-white/50 hover:bg-white/10'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
