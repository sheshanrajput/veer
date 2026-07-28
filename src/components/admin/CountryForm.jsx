import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CountryForm({ country, onCancel, onSubmit }) {
  const isEdit = !!country;
  const [name, setName] = useState(country?.name || '');
  const [code, setCode] = useState(country?.code || '');
  const [zone, setZone] = useState(country?.zone || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) {
      toast.error('Name and Code are required');
      return;
    }

    setLoading(true);
    try {
      const url = isEdit ? `/api/countries/${country.id}` : '/api/countries';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          code: code.toUpperCase().trim(),
          zone: zone.trim() || null,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(isEdit ? 'Country updated successfully' : 'Country added successfully');
        onSubmit();
      } else {
        toast.error(data.error || 'Something went wrong');
      }
    } catch (error) {
      console.error('Submit country error:', error);
      toast.error('An error occurred during submission');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 font-sans">
      <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-4">
        <h2 className="text-xl font-bold text-white">
          {isEdit ? 'Edit Target Country' : 'Add Target Country'}
        </h2>
      </div>

      <div className="space-y-4">
        {/* Country Name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-white/60 uppercase tracking-wider">
            Country Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. United States"
            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-primary transition-all text-sm"
            required
          />
        </div>

        {/* Country Code */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-white/60 uppercase tracking-wider">
            Country Code (ISO 2-Letter)
          </label>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g. US"
            maxLength={2}
            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-primary transition-all text-sm uppercase"
            required
          />
        </div>

        {/* Zone */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-white/60 uppercase tracking-wider">
            Logistics Zone / Transit Info (Optional)
          </label>
          <input
            type="text"
            value={zone}
            onChange={(e) => setZone(e.target.value)}
            placeholder="e.g. North America / Zone A"
            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-primary transition-all text-sm"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-xl text-sm transition-colors disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 bg-secondary hover:bg-secondary-dark text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-secondary/15 flex items-center gap-2 disabled:opacity-50"
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          <span>{isEdit ? 'Save Changes' : 'Add Country'}</span>
        </button>
      </div>
    </form>
  );
}
