interface Filters {
  minStars: number;
  maxPrice: number;
  locality: string;
}

interface Props {
  filters: Filters;
  onChange(filters: Filters): void;
}

const LOCALITIES: Record<string, string[]> = {
  Chennai: ['Nungambakkam', 'Anna Salai', 'Adyar', 'Perungudi', 'Chennai Airport'],
  Bangalore: ['HAL Airport Road', 'Vittal Mallya Road', 'Residency Road', 'Whitefield', 'Koramangala'],
  Mumbai: ['Colaba', 'Nariman Point', 'BKC / Kurla', 'Juhu'],
};

export default function FilterPanel({ filters, onChange }: Props) {
  const allLocalities = Object.values(LOCALITIES).flat();

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
      <h3 className="font-semibold text-gray-800 text-sm">Filters</h3>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Min Star Rating</label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map(s => (
            <button
              key={s}
              onClick={() => onChange({ ...filters, minStars: filters.minStars === s ? 0 : s })}
              className={`flex-1 py-1.5 rounded text-sm font-medium transition-colors ${
                filters.minStars >= s
                  ? 'bg-amber-400 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s}★
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">
          Max Price: <span className="text-blue-600 font-semibold">
            {filters.maxPrice > 0 ? `₹${filters.maxPrice.toLocaleString()}` : 'Any'}
          </span>
        </label>
        <input
          type="range"
          min={0}
          max={50000}
          step={500}
          value={filters.maxPrice}
          onChange={e => onChange({ ...filters, maxPrice: Number(e.target.value) })}
          className="w-full accent-blue-600"
        />
        <div className="flex justify-between text-xs text-gray-400 mt-0.5">
          <span>Any</span>
          <span>₹50,000</span>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Locality</label>
        <select
          value={filters.locality}
          onChange={e => onChange({ ...filters, locality: e.target.value })}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Areas</option>
          {allLocalities.map(l => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
      </div>

      <button
        onClick={() => onChange({ minStars: 0, maxPrice: 0, locality: '' })}
        className="w-full text-xs text-gray-500 hover:text-gray-700 underline"
      >
        Clear filters
      </button>
    </div>
  );
}
