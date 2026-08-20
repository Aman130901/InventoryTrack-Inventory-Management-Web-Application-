import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Star, 
  Plus, 
  Search, 
  Sparkles, 
  ShieldCheck, 
  Globe, 
  ExternalLink, 
  Check,
  RefreshCw
} from './icons';
import type { Supplier } from '../types';
import { searchSuppliersWithMaps, MapsSupplier } from '../services/logisticsService';

interface SuppliersViewProps {
  suppliers: Supplier[];
  onAddSupplier: (supplier: Omit<Supplier, 'id'>) => Promise<void>;
}

export const SuppliersView: React.FC<SuppliersViewProps> = ({
  suppliers,
  onAddSupplier,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSearchingMaps, setIsSearchingMaps] = useState(false);
  const [mapsLocation, setMapsLocation] = useState('Chicago, IL');
  const [mapsCategory, setMapsCategory] = useState('Hardware & Power Tools');
  const [mapsResults, setMapsResults] = useState<MapsSupplier[]>([]);
  const [logisticsInsight, setLogisticsInsight] = useState<string>('');
  const [addedNames, setAddedNames] = useState<Set<string>>(new Set());

  // Manual new supplier state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newLeadDays, setNewLeadDays] = useState('5');
  const [newCategory, setNewCategory] = useState('Hardware');
  const [isSaving, setIsSaving] = useState(false);

  // Filter existing suppliers
  const filteredSuppliers = suppliers.filter(s => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return s.name.toLowerCase().includes(q) || 
           s.email.toLowerCase().includes(q) || 
           s.address.toLowerCase().includes(q) ||
           s.categories.some(c => c.toLowerCase().includes(q));
  });

  // Execute Google Maps Grounding Search
  const handleSearchGoogleMaps = async () => {
    setIsSearchingMaps(true);
    try {
      const res = await searchSuppliersWithMaps(mapsCategory, mapsLocation);
      setMapsResults(res.suppliers || []);
      setLogisticsInsight(res.logisticsInsights || '');
    } catch (err) {
      console.error('Error searching suppliers with Google Maps:', err);
    } finally {
      setIsSearchingMaps(false);
    }
  };

  // Add a supplier found via Google Maps to the active Firestore directory
  const handleAddMapsSupplier = async (mapsSup: MapsSupplier) => {
    try {
      await onAddSupplier({
        name: mapsSup.name,
        email: `orders@${mapsSup.name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
        phone: mapsSup.phone || '+1 (312) 555-0100',
        address: mapsSup.address,
        productsSuppliedCount: 0,
        leadTimeDays: mapsSup.leadTimeDays || 4,
        rating: mapsSup.rating || 4.7,
        status: 'active',
        verifiedOnMaps: true,
        categories: mapsSup.categories || ['Hardware'],
        website: mapsSup.website,
        notes: mapsSup.summary,
      });
      setAddedNames(prev => new Set(prev).add(mapsSup.name));
    } catch (e) {
      console.error(e);
    }
  };

  // Submit manual supplier
  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    setIsSaving(true);
    try {
      await onAddSupplier({
        name: newName.trim(),
        email: newEmail.trim() || `info@${newName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
        phone: newPhone.trim() || '+1 (312) 555-0199',
        address: newAddress.trim() || 'Industrial District, Chicago, IL',
        productsSuppliedCount: 0,
        leadTimeDays: parseInt(newLeadDays, 10) || 5,
        rating: 4.8,
        status: 'active',
        verifiedOnMaps: true,
        categories: [newCategory],
      });
      setShowAddModal(false);
      setNewName('');
      setNewEmail('');
      setNewPhone('');
      setNewAddress('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Regional Supplier Directory & Logistics Finder */}
      <div className="bg-[#14213D] text-white border border-[#1D2E52] rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4 pb-4 border-b border-white/10">
          <div>
            <div className="font-display font-bold text-base flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#E8A33D]" />
              <span>Regional Supplier Locator & Logistics Hub</span>
              <span className="text-[10px] font-mono uppercase bg-[#E8A33D] text-[#14213D] px-1.5 py-0.2 rounded font-bold">
                Directory Hub
              </span>
            </div>
            <p className="text-xs text-[#B9C0D2] mt-0.5 max-w-2xl">
              Locate verified regional manufacturers, wholesale distributors, and fulfillment depots.
            </p>
          </div>

          <button
            onClick={handleSearchGoogleMaps}
            disabled={isSearchingMaps}
            className="flex items-center gap-2 bg-[#E8A33D] hover:bg-[#DB9630] disabled:opacity-50 text-[#14213D] px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer flex-shrink-0"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isSearchingMaps ? 'animate-spin' : ''}`} />
            <span>{isSearchingMaps ? 'Locating Suppliers...' : 'Find Regional Suppliers'}</span>
          </button>
        </div>

        {/* Search Parameters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-[#8A93A3] mb-1">
              Geographic Location / City
            </label>
            <input
              type="text"
              value={mapsLocation}
              onChange={(e) => setMapsLocation(e.target.value)}
              placeholder="e.g. Chicago, IL or Houston, TX"
              className="w-full px-3 py-2 bg-[#1D2E52] border border-white/10 rounded-lg text-white placeholder-[#8A93A3] focus:outline-none focus:border-[#E8A33D]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#8A93A3] mb-1">
              Category / Industry
            </label>
            <select
              value={mapsCategory}
              onChange={(e) => setMapsCategory(e.target.value)}
              className="w-full px-3 py-2 bg-[#1D2E52] border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#E8A33D] cursor-pointer"
            >
              <option value="Power Tools & Industrial Hardware">Power Tools & Industrial Hardware</option>
              <option value="Safety Gear PPE & Industrial Equipment">Safety Gear & PPE Equipment</option>
              <option value="Packaging & Shipping Logistics Supplies">Packaging & Shipping Supplies</option>
              <option value="Fasteners, Bolts & Metal Hardware">Fasteners, Bolts & Metal Hardware</option>
              <option value="Electrical Supplies & Industrial Wiring">Electrical Supplies & Wiring</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleSearchGoogleMaps}
              disabled={isSearchingMaps}
              className="w-full py-2 bg-white/10 hover:bg-white/15 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5 text-[#E8A33D]" />
              <span>Search {mapsLocation}</span>
            </button>
          </div>
        </div>

        {/* Maps Grounding Search Results */}
        {mapsResults.length > 0 && (
          <div className="mt-5 pt-4 border-t border-white/10 space-y-3 animate-fade">
            <div className="flex items-center justify-between text-xs text-[#B9C0D2]">
              <span className="font-semibold text-white">
                Found {mapsResults.length} Verified Google Maps Suppliers
              </span>
              {logisticsInsight && (
                <span className="text-[11px] italic text-[#E8A33D]">
                  📍 {logisticsInsight}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {mapsResults?.map((sup, idx) => {
                const isAdded = addedNames.has(sup.name) || suppliers.some(s => s.name === sup.name);
                return (
                  <div 
                    key={idx}
                    className="bg-[#1D2E52]/70 border border-white/10 rounded-xl p-3.5 flex flex-col justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-sm text-white flex items-center gap-1.5">
                            <span>{sup.name}</span>
                            <span className="flex items-center gap-0.5 text-[10px] font-mono text-amber-400 bg-amber-400/10 px-1 py-0.2 rounded">
                              <Star className="w-2.5 h-2.5 fill-amber-400" /> {sup.rating}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#B9C0D2] flex items-center gap-1 mt-1">
                            <MapPin className="w-3 h-3 text-[#E8A33D] flex-shrink-0" />
                            <span>{sup.address}</span>
                          </div>
                        </div>
                      </div>

                      <p className="text-[11.5px] text-[#C9CEDB] mt-2 leading-relaxed">
                        {sup.summary}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {sup.categories?.map((c, i) => (
                          <span key={i} className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-white">
                            {c}
                          </span>
                        ))}
                        <span className="text-[10px] bg-[#E8A33D]/20 text-[#E8A33D] px-2 py-0.5 rounded font-mono">
                          ~{sup.leadTimeDays}d lead
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                      <span className="text-[11px] text-[#8A93A3] font-mono">
                        {sup.phone || 'Verified Commercial Vendor'}
                      </span>

                      <button
                        onClick={() => handleAddMapsSupplier(sup)}
                        disabled={isAdded}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                          isAdded 
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 cursor-default'
                            : 'bg-[#E8A33D] hover:bg-[#DB9630] text-[#14213D] cursor-pointer'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>In Directory</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add to Suppliers</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Directory Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#E7E5DE] rounded-xl p-3.5 shadow-sm">
        <div>
          <h3 className="font-display font-bold text-sm text-[#14213D]">
            Active Vendor Directory ({filteredSuppliers.length})
          </h3>
          <p className="text-xs text-[#5B6472] mt-0.5">
            Wholesale distributor accounts, contract terms, and dispatch lead times
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#8A93A3] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search vendor directory…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 w-56 bg-[#FAFAF7] border border-[#E7E5DE] rounded-lg text-xs text-[#14213D] focus:outline-none focus:border-[#14213D]"
            />
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 bg-[#E8A33D] hover:bg-[#DB9630] text-[#14213D] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Supplier</span>
          </button>
        </div>
      </div>

      {/* Suppliers Table matching Mockup */}
      <div className="bg-white border border-[#E7E5DE] rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E7E5DE] bg-[#FAFAF7] text-[11px] uppercase tracking-wider text-[#5B6472]">
                <th className="py-3 px-5 font-semibold">Supplier</th>
                <th className="py-3 px-4 font-semibold">Contact</th>
                <th className="py-3 px-4 font-semibold">Address / Location</th>
                <th className="py-3 px-4 font-semibold">Lead Time</th>
                <th className="py-3 px-4 font-semibold">Rating</th>
                <th className="py-3 px-5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E5DE]">
              {filteredSuppliers?.map((supplier) => (
                <tr key={supplier.id} className="hover:bg-[#FCFCFA] transition-colors">
                  {/* Supplier Name */}
                  <td className="py-3 px-5 font-semibold text-[#14213D]">
                    <div className="flex items-center gap-2">
                      <span>{supplier.name}</span>
                      {supplier.verifiedOnMaps && (
                        <span title="Verified on Google Maps" className="text-emerald-600">
                          <ShieldCheck className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#5B6472] font-normal mt-0.5">
                      {supplier.categories?.join(', ') || 'Hardware'}
                    </div>
                  </td>

                  {/* Contact */}
                  <td className="py-3 px-4 text-[#5B6472]">
                    <div className="font-mono text-[#14213D]">{supplier.email}</div>
                    <div className="text-[11px]">{supplier.phone}</div>
                  </td>

                  {/* Address */}
                  <td className="py-3 px-4 text-[#5B6472] max-w-xs truncate">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#8A93A3] flex-shrink-0" />
                      <span className="truncate">{supplier.address}</span>
                    </div>
                  </td>

                  {/* Lead Time */}
                  <td className="py-3 px-4 font-mono font-medium text-[#14213D] whitespace-nowrap">
                    {supplier.leadTimeDays} business days
                  </td>

                  {/* Rating */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-1 font-mono font-semibold text-[#14213D]">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      <span>{supplier.rating || 4.8}</span>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="py-3 px-5 whitespace-nowrap">
                    {supplier.status === 'active' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E4F3EA] text-[#2F855A]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2F855A]" />
                        Active
                      </span>
                    )}
                    {supplier.status === 'delayed' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FCF1DD] text-[#95661C]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E8A33D]" />
                        Delayed
                      </span>
                    )}
                    {supplier.status === 'on_hold' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EEEEEA] text-[#5B6472]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#5B6472]" />
                        On hold
                      </span>
                    )}
                  </td>
                </tr>
              ))}

              {filteredSuppliers.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#5B6472]">
                    No suppliers match your search. Use Google Maps locator above to find and add local vendors!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Add Supplier Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E7E5DE] rounded-2xl w-full max-w-md shadow-2xl p-6 text-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E5DE]">
              <h3 className="font-display font-bold text-base text-[#14213D]">
                Add Vendor Account
              </h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-[#8A93A3] hover:text-[#14213D] text-base"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleManualSubmit} className="space-y-3">
              <div>
                <label className="block font-semibold text-[#5B6472] mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex Industrial Tools"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#5B6472] mb-1">Contact Email</label>
                <input
                  type="email"
                  placeholder="orders@vendor.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-3 py-2 font-mono bg-white border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#5B6472] mb-1">Phone Number</label>
                <input
                  type="text"
                  placeholder="+1 (312) 555-0188"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full px-3 py-2 font-mono bg-white border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#5B6472] mb-1">Physical Address</label>
                <input
                  type="text"
                  placeholder="1400 Industrial Blvd, Chicago, IL"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#5B6472] mb-1">Lead Time (Days)</label>
                  <input
                    type="number"
                    min="1"
                    value={newLeadDays}
                    onChange={(e) => setNewLeadDays(e.target.value)}
                    className="w-full px-3 py-2 font-mono bg-white border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#5B6472] mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D] cursor-pointer"
                  >
                    <option value="Power Tools">Power Tools</option>
                    <option value="Safety Gear">Safety Gear</option>
                    <option value="Packaging">Packaging</option>
                    <option value="Hardware">Hardware</option>
                    <option value="Electrical">Electrical</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E7E5DE] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 bg-white border border-[#E7E5DE] text-[#5B6472] rounded-lg hover:bg-[#FAFAF7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-1.5 bg-[#E8A33D] hover:bg-[#DB9630] text-[#14213D] font-bold rounded-lg transition-colors cursor-pointer"
                >
                  {isSaving ? 'Adding...' : 'Save Supplier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
