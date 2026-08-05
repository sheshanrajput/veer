"use client";

import { useState, useEffect } from 'react';
import { Settings, ShieldAlert, Wifi, WifiOff, Loader2, Save, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SiteSettingsPage() {
  const [websiteLive, setWebsiteLive] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch settings
  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (res.ok) {
        setWebsiteLive(data.settings.website_live);
      } else {
        toast.error(data.error || 'Failed to fetch settings');
      }
    } catch (error) {
      console.error('Fetch settings error:', error);
      toast.error('An error occurred while fetching settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Save settings
  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ website_live: websiteLive }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || 'Settings saved successfully');
        setWebsiteLive(data.settings.website_live);
      } else {
        toast.error(data.error || 'Failed to save settings');
      }
    } catch (error) {
      console.error('Save settings error:', error);
      toast.error('An error occurred while saving settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <Settings className="text-primary animate-spin-slow" />
          <span>Site Settings</span>
        </h1>
        <p className="text-white/40 text-sm mt-1">
          Configure global configurations and maintenance states for the website.
        </p>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 text-white/40">
          <Loader2 size={32} className="animate-spin text-primary" />
          <span className="text-sm font-medium">Loading settings...</span>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Main Card */}
          <div className="bg-dark-light border border-white/5 rounded-card p-6 md:p-8 shadow-premium hover:shadow-premium-hover transition-all duration-300">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <ShieldAlert size={20} className="text-secondary" />
              <span>Maintenance & Construction Mode</span>
            </h2>

            <div className="space-y-6">
              {/* Toggle switch area */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 rounded-2xl bg-white/5 border border-white/5 transition-all">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-white">Website Live Status</span>
                    {websiteLive ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-success/15 text-success border border-success/20">
                        <Wifi size={12} />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-secondary/15 text-secondary border border-secondary/20">
                        <WifiOff size={12} />
                        Under Construction
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-white/60 leading-relaxed max-w-lg">
                    When under construction, visitors to the site will be redirected to an attractive under-construction splash page. You will still have full access to this admin panel.
                  </p>
                </div>

                {/* Switch widget */}
                <div className="flex items-center">
                  <button
                    onClick={() => setWebsiteLive(!websiteLive)}
                    className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      websiteLive ? 'bg-primary' : 'bg-white/10'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                        websiteLive ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Info alerts */}
              {websiteLive ? (
                <div className="p-4 rounded-xl bg-success/5 border border-success/10 text-success text-sm leading-relaxed">
                  <strong>Standard Mode:</strong> The site is currently live and accessible globally. Visitors can view services, track packages, check target countries, and make inquiries.
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-secondary/5 border border-secondary/10 text-secondary text-sm leading-relaxed">
                  <strong>Maintenance Mode:</strong> The website is currently set to "Under Construction". Any public visitor is blocked and gets the beautiful animation splash page.
                </div>
              )}
            </div>
          </div>

          {/* Action button */}
          <div className="flex items-center justify-between gap-4 pt-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-white/40 hover:text-white transition-colors"
            >
              <span>Visit main website</span>
              <ExternalLink size={12} />
            </a>

            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-secondary hover:bg-secondary-dark text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-secondary/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              <span>Save Settings</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
