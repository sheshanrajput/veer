"use client";

import { useState, useEffect } from 'react';
import { Search, Trash2, Loader2, ChevronLeft, ChevronRight, AlertTriangle, Mail, Eye, Calendar, User, Phone, Check, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ContactsAdminPage() {
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState(''); // filter by status ('Unread', 'Read')
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);

  // Modal / Action states
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch Contact Messages
  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/contact?search=${encodeURIComponent(debouncedSearch)}&status=${status}&page=${page}&limit=8`);
      const data = await res.json();
      if (res.ok) {
        setMessages(data.messages || []);
        setTotalPages(data.pagination.totalPages || 1);
        setTotalItems(data.pagination.totalItems || 0);
        setUnreadCount(data.unreadCount || 0);
      } else {
        toast.error(data.error || 'Failed to fetch contact messages');
      }
    } catch (error) {
      console.error('Fetch contact messages error:', error);
      toast.error('An error occurred while fetching contact messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, [debouncedSearch, status, page]);

  // Handle Mark as Read / Update Status
  const handleUpdateStatus = async (msgId, newStatus) => {
    try {
      const res = await fetch(`/api/contact/${msgId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        toast.success(`Message marked as ${newStatus.toLowerCase()}`);
        if (selectedMessage && selectedMessage.id === msgId) {
          setSelectedMessage(prev => ({ ...prev, status: newStatus }));
        }
        fetchMessages();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to update message status');
      }
    } catch (error) {
      console.error('Update message status error:', error);
      toast.error('Failed to update status');
    }
  };

  // Open Message Details Modal
  const handleViewDetails = (msg) => {
    setSelectedMessage(msg);
    if (msg.status === 'Unread') {
      handleUpdateStatus(msg.id, 'Read');
    }
  };

  // Handle Delete
  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/contact/${deleteId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        toast.success('Message deleted successfully');
        setDeleteId(null);
        if (selectedMessage && selectedMessage.id === deleteId) {
          setSelectedMessage(null);
        }
        fetchMessages();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to delete message');
      }
    } catch (error) {
      console.error('Delete message error:', error);
      toast.error('Failed to delete message');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <Mail className="text-secondary w-8 h-8" />
          <span>Contact Inquiries</span>
          {unreadCount > 0 && (
            <span className="relative flex h-6 w-6">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-6 w-6 bg-red-500 text-white font-black text-xs items-center justify-center shadow-lg shadow-red-500/30">
                {unreadCount}
              </span>
            </span>
          )}
        </h1>
        <p className="text-white/40 text-sm mt-1">Review and manage support requests submitted by visitors.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-dark-light border border-white/5 p-4 rounded-2xl shadow-xl">
        <div className="relative flex-1 w-full max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/30">
            <Search size={18} />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, phone, message..."
            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200 text-sm"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto shrink-0 justify-end">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="px-4 py-2.5 bg-dark border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary text-sm font-semibold cursor-pointer"
          >
            <option value="" className="bg-[#111] text-white">All Statuses</option>
            <option value="Unread" className="bg-[#111] text-white">Unread</option>
            <option value="Read" className="bg-[#111] text-white">Read</option>
            <option value="Replied" className="bg-[#111] text-white">Replied</option>
          </select>
        </div>
      </div>

      {/* Messages Grid/Table */}
      {loading && messages.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 text-white/40">
          <Loader2 size={32} className="animate-spin text-secondary" />
          <span className="text-sm font-medium">Loading inquiries...</span>
        </div>
      ) : messages.length === 0 ? (
        <div className="py-20 text-center text-white/30 text-sm bg-dark-light border border-white/5 rounded-card flex flex-col items-center justify-center gap-2">
          <p>No messages found.</p>
          {(debouncedSearch || status) && <p className="text-xs text-white/20">Try clearing or changing your filters.</p>}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-dark-light border border-white/5 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02] text-xs font-bold text-white/40 uppercase tracking-wider">
                    <th className="p-4 pl-6">Client Info</th>
                    <th className="p-4">Destination / Service</th>
                    <th className="p-4">Message Snippet</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Submitted</th>
                    <th className="p-4 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm">
                   {messages.map((msg) => (
                    <tr 
                      key={msg.id} 
                      onClick={() => handleViewDetails(msg)}
                      className={`hover:bg-white/[0.02] cursor-pointer transition-colors ${msg.status === 'Unread' ? 'font-bold text-white bg-white/[0.01]' : 'text-white/70'}`}
                    >
                      <td className="p-4 pl-6">
                        <div className="font-bold text-white flex items-center gap-2">
                          {msg.status === 'Unread' && (
                            <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                          )}
                          {msg.name}
                        </div>
                        <div className="text-xs text-white/40 mt-0.5">{msg.email}</div>
                        <div className="text-xs text-white/40 mt-0.5">{msg.phone}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-medium text-white/90">{msg.country}</div>
                        <div className="text-xs text-secondary mt-0.5">{msg.service}</div>
                      </td>
                      <td className="p-4 max-w-xs truncate">
                        {msg.message}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                          msg.status === 'Unread' 
                            ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' 
                            : msg.status === 'Replied'
                            ? 'bg-success/10 text-success border border-success/20'
                            : 'bg-white/5 text-white/40 border border-white/10'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            msg.status === 'Unread' 
                              ? 'bg-blue-400 animate-pulse' 
                              : msg.status === 'Replied'
                              ? 'bg-success'
                              : 'bg-white/40'
                          }`} />
                          {msg.status}
                        </span>
                      </td>
                      <td className="p-4 text-xs text-white/40">
                        {new Date(msg.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="p-4 pr-6 text-right space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewDetails(msg);
                          }}
                          className="p-1.5 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white rounded-xl transition-all border border-white/5 inline-flex items-center gap-1 text-xs font-medium"
                          title="View Details"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteId(msg.id);
                          }}
                          className="p-1.5 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white rounded-xl transition-all border border-red-500/5 inline-flex items-center"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between bg-dark-light border border-white/5 p-4 rounded-2xl shadow-xl">
              <p className="text-xs text-white/40">
                Showing <span className="font-semibold text-white">{messages.length}</span> of{' '}
                <span className="font-semibold text-white">{totalItems}</span> Inquiries
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-1.5 rounded-lg bg-white/5 border border-white/5 text-white/60 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-xs font-semibold text-white/80 px-2">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="p-1.5 rounded-lg bg-white/5 border border-white/5 text-white/60 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Message Details Modal */}
      {selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-2xl bg-dark-light border border-white/5 rounded-card p-6 md:p-8 max-h-[90vh] overflow-y-auto shadow-2xl relative space-y-6">
            <div className="flex justify-between items-start border-b border-white/5 pb-4">
              <div>
                <span className="text-[10px] text-secondary font-bold uppercase tracking-widest bg-secondary/15 px-2.5 py-1 rounded-full border border-secondary/10">
                  Inquiry Details
                </span>
                <h2 className="text-xl font-bold text-white mt-3">
                  Message from {selectedMessage.name}
                </h2>
              </div>
              <button
                onClick={() => setSelectedMessage(null)}
                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-xl text-xs transition-colors border border-white/5"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Contact Information */}
              <div className="space-y-3.5 bg-white/[0.02] border border-white/5 p-4 rounded-xl">
                <h3 className="text-xs font-bold text-white/40 uppercase tracking-wider flex items-center gap-1.5">
                  <User size={14} className="text-primary" /> Sender Info
                </h3>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-white">{selectedMessage.name}</p>
                  <p className="text-xs text-white/60">{selectedMessage.email}</p>
                  <p className="text-xs text-white/60">{selectedMessage.phone}</p>
                </div>
              </div>

              {/* Shipping Details */}
              <div className="space-y-3.5 bg-white/[0.02] border border-white/5 p-4 rounded-xl">
                <h3 className="text-xs font-bold text-white/40 uppercase tracking-wider flex items-center gap-1.5">
                  <RefreshCw size={14} className="text-primary" /> Service request
                </h3>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-white">Destination: <span className="text-secondary font-bold">{selectedMessage.country}</span></p>
                  <p className="text-xs text-white/60">Service Mode: {selectedMessage.service}</p>
                  <p className="text-[10px] text-white/40 flex items-center gap-1 mt-1">
                    <Calendar size={12} />
                    Submitted: {new Date(selectedMessage.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Message Body */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-white/40 uppercase tracking-wider">
                Message Content
              </h3>
              <div className="p-4 bg-white/5 border border-white/5 rounded-xl text-white text-sm leading-relaxed whitespace-pre-wrap select-text">
                {selectedMessage.message}
              </div>
            </div>

            {/* Status & Options */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/5">
              <div className="flex items-center gap-2">
                <span className="text-xs text-white/40">Status:</span>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                  selectedMessage.status === 'Unread' 
                    ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' 
                    : selectedMessage.status === 'Replied'
                    ? 'bg-success/10 text-success border border-success/20'
                    : 'bg-white/5 text-white/40 border border-white/10'
                }`}>
                  {selectedMessage.status}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {selectedMessage.status !== 'Replied' && (
                  <button
                    onClick={() => handleUpdateStatus(selectedMessage.id, 'Replied')}
                    className="px-4 py-2 bg-success/20 hover:bg-success text-success hover:text-white font-bold rounded-xl text-xs transition-all border border-success/30 flex items-center gap-1.5"
                  >
                    <Check size={14} />
                    <span>Mark as Replied</span>
                  </button>
                )}
                {selectedMessage.status === 'Replied' && (
                  <button
                    onClick={() => handleUpdateStatus(selectedMessage.id, 'Read')}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white font-semibold rounded-xl text-xs transition-all border border-white/15"
                  >
                    <span>Mark as Read Only</span>
                  </button>
                )}
                <button
                  onClick={() => setDeleteId(selectedMessage.id)}
                  className="px-4 py-2 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white font-bold rounded-xl text-xs transition-all border border-red-500/10"
                >
                  Delete Message
                </button>
              </div>
            </div>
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
              <h3 className="text-lg font-bold text-white">Delete Inquiry?</h3>
            </div>
            <p className="text-sm text-white/60 leading-relaxed">
              Are you sure you want to permanently delete this contact inquiry? This action cannot be undone.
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
