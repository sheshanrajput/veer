"use client";

import { useState, useEffect } from 'react';
import { Plus, Search, Trash2, Edit2, Loader2, ChevronLeft, ChevronRight, AlertTriangle, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import CountryForm from '@/components/admin/CountryForm';

export default function CountriesAdminPage() {
  const [countries, setCountries] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal states
  const [formOpen, setFormOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch Countries
  const fetchCountries = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/countries');
      const data = await res.json();
      if (res.ok) {
        setCountries(data.countries || []);
      } else {
        toast.error(data.error || 'Failed to fetch countries');
      }
    } catch (error) {
      console.error('Fetch countries error:', error);
      toast.error('An error occurred while fetching countries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCountries();
  }, []);

  // Filter countries locally based on search
  const filteredCountries = countries.filter(c => 
    c.name.toLowerCase().includes(debouncedSearch.toLowerCase()) || 
    c.code.toLowerCase().includes(debouncedSearch.toLowerCase()) || 
    (c.zone && c.zone.toLowerCase().includes(debouncedSearch.toLowerCase()))
  );

  // Handle Delete
  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/countries/${deleteId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        toast.success('Country deleted successfully');
        setDeleteId(null);
        fetchCountries();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to delete country');
      }
    } catch (error) {
      console.error('Delete country error:', error);
      toast.error('Failed to delete country');
    } finally {
      setDeleting(false);
    }
  };

  // Open Add Modal
  const handleAddClick = () => {
    setEditingCountry(null);
    setFormOpen(true);
  };

  // Open Edit Modal
  const handleEditClick = (country) => {
    setEditingCountry(country);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Globe className="text-secondary w-8 h-8" />
            Targeted Countries
          </h1>
          <p className="text-white/40 text-sm mt-1">Manage target destinations for customer shipments.</p>
        </div>
        <button
          onClick={handleAddClick}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-secondary hover:bg-secondary-dark text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-secondary/20 self-start sm:self-auto"
        >
          <Plus size={18} />
          <span>Add Country</span>
        </button>
      </div>

      {/* Search Filter */}
      <div className="flex items-center justify-between gap-4 bg-dark-light border border-white/5 p-4 rounded-2xl shadow-xl">
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/30">
            <Search size={18} />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by country name, code, or zone..."
            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200 text-sm"
          />
        </div>
      </div>

      {/* Countries Grid */}
      {loading && countries.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 text-white/40">
          <Loader2 size={32} className="animate-spin text-secondary" />
          <span className="text-sm font-medium">Loading targeted countries...</span>
        </div>
      ) : filteredCountries.length === 0 ? (
        <div className="py-20 text-center text-white/30 text-sm bg-dark-light border border-white/5 rounded-card flex flex-col items-center justify-center gap-2">
          <p>No countries found.</p>
          {debouncedSearch && <p className="text-xs text-white/20">Try clearing or changing your search term.</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredCountries.map((c) => (
            <div
              key={c.id}
              className="bg-dark-light border border-white/5 rounded-2xl p-5 shadow-premium hover:shadow-premium-hover transition-all duration-300 flex flex-col justify-between gap-4 relative group"
            >
              <div>
                <span className="text-[10px] text-secondary font-bold uppercase tracking-widest bg-secondary/15 px-2.5 py-1 rounded-full border border-secondary/10">
                  {c.code}
                </span>
                <h3 className="font-bold text-lg text-white mt-3 truncate">{c.name}</h3>
                {c.zone && (
                  <p className="text-white/40 text-xs mt-1 truncate">{c.zone}</p>
                )}
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                <button
                  onClick={() => handleEditClick(c)}
                  className="flex-1 py-1.5 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white rounded-xl text-xs font-semibold transition-all border border-white/5 flex items-center justify-center gap-1.5"
                >
                  <Edit2 size={12} />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => setDeleteId(c.id)}
                  className="p-2 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white rounded-xl transition-all border border-red-500/5"
                  title="Delete"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Form Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-dark-light border border-white/5 rounded-card p-6 md:p-8 max-h-[90vh] overflow-y-auto shadow-2xl relative animate-in zoom-in-95 duration-200">
            <CountryForm
              country={editingCountry}
              onCancel={() => setFormOpen(false)}
              onSubmit={() => {
                setFormOpen(false);
                fetchCountries();
              }}
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-dark-lighter border border-white/5 rounded-card-sm p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <div className="p-2 rounded-xl bg-red-500/10">
                <AlertTriangle size={24} />
              </div>
              <h3 className="text-lg font-bold text-white">Delete Country?</h3>
            </div>
            <p className="text-sm text-white/60 leading-relaxed">
              Are you sure you want to permanently delete this country? This action will remove it from the contact page country dropdown options and cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDeleteId(null)}
                disabled={deleting}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-xl text-sm transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl text-sm transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {deleting && <Loader2 size={14} className="animate-spin" />}
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
