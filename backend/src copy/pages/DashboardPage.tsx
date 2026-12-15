import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  CarFront,
  Heart,
  MessageSquare,
  User as UserIcon,
  Settings,
  PlusCircle,
  Edit3,
  Trash2,
  CheckCircle2,
  Clock,
  XCircle,
  Eye,
  Archive,
} from 'lucide-react';
import type { Car, Enquiry } from '@/types';
import { apiRequest } from '@/lib/api';
import { useAuth, useRequireAuthRedirect } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatLakhs, formatKm, formatRelativeDate } from '@/lib/format';
import { StatsCard } from '@/components/ui/StatsCard';
import { Modal } from '@/components/ui/Modal';
import { CarCard } from '@/components/CarCard';
import { EmptyState } from '@/components/ui/EmptyState';

type Section = 'overview' | 'listings' | 'saved' | 'enquiries' | 'profile' | 'settings';

const STATUS_BADGE: Record<string, string> = {
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
  SOLD: 'bg-blue-50 text-blue-700 border-blue-200',
  ARCHIVED: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function DashboardPage() {
  const { user, loading: authLoading } = useRequireAuthRedirect();
  const { refreshUser } = useAuth();
  const { showToast } = useToast();

  const [section, setSection] = useState<Section>('overview');
  const [myCars, setMyCars] = useState<Car[]>([]);
  const [savedCars, setSavedCars] = useState<Car[]>([]);
  const [receivedEnquiries, setReceivedEnquiries] = useState<Enquiry[]>([]);
  const [sentEnquiries, setSentEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit listing modal
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [editPrice, setEditPrice] = useState(0);
  const [editKm, setEditKm] = useState(0);
  const [editLocation, setEditLocation] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Profile/Settings forms
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileCity, setProfileCity] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [carsRes, savedRes, enqRes] = await Promise.all([
        apiRequest<{ cars: Car[] }>('/api/cars/mine'),
        apiRequest<{ cars: Car[] }>('/api/wishlist'),
        apiRequest<{ received: Enquiry[]; sent: Enquiry[] }>('/api/enquiries'),
      ]);
      setMyCars(carsRes.cars || []);
      setSavedCars(savedRes.cars || []);
      setReceivedEnquiries(enqRes.received || []);
      setSentEnquiries(enqRes.sent || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      setProfilePhone(user.phone || '');
      setProfileCity(user.city || '');
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const openEdit = (car: Car) => {
    setEditingCar(car);
    setEditPrice(car.price);
    setEditKm(car.kmDriven);
    setEditLocation(car.location);
    setEditDesc(car.description);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCar) return;
    setSavingEdit(true);
    try {
      await apiRequest(`/api/cars/${editingCar.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          price: editPrice,
          kmDriven: editKm,
          location: editLocation,
          description: editDesc,
        }),
      });
      setEditingCar(null);
      showToast('Listing updated and queued for moderation review.', 'success');
      await loadData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to update listing.', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleStatusChange = async (carId: string, status: 'SOLD' | 'ARCHIVED') => {
    await apiRequest(`/api/cars/${carId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    showToast(`Listing marked as ${status}.`, 'info');
    await loadData();
  };

  const handleDeleteListing = async (carId: string) => {
    if (!window.confirm('Permanently delete this vehicle listing?')) return;
    await apiRequest(`/api/cars/${carId}`, { method: 'DELETE' });
    showToast('Listing deleted.', 'info');
    await loadData();
  };

  const handleEnquiryStatus = async (enqId: string, status: 'NEW' | 'CONTACTED' | 'CLOSED') => {
    await apiRequest(`/api/enquiries/${enqId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    showToast(`Enquiry marked as ${status}.`, 'success');
    await loadData();
  };

  const handleProfileSave = async (e: React.FormEvent, withPassword = false) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await apiRequest('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify(
          withPassword
            ? { currentPassword, newPassword }
            : { name: profileName, phone: profilePhone, city: profileCity }
        ),
      });
      await refreshUser();
      setCurrentPassword('');
      setNewPassword('');
      showToast(withPassword ? 'Password updated!' : 'Profile updated!', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Update failed.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] pt-32 px-4 text-center text-sm text-[#737373]">
        Loading dashboard...
      </div>
    );
  }

  const SIDEBAR_ITEMS: Array<{ id: Section; label: string; icon: React.ReactNode; count?: number }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'listings', label: 'My Listings', icon: <CarFront className="w-4 h-4" />, count: myCars.length },
    { id: 'saved', label: 'Saved Cars', icon: <Heart className="w-4 h-4" />, count: savedCars.length },
    { id: 'enquiries', label: 'Buyer Enquiries', icon: <MessageSquare className="w-4 h-4" />, count: receivedEnquiries.length },
    { id: 'profile', label: 'Profile', icon: <UserIcon className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA] pt-24 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
              Member Workspace
            </span>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#101820]">
              Welcome, {user.name}
            </h1>
          </div>
          <Link
            to="/sell"
            className="inline-flex items-center gap-2 self-start rounded-xl bg-[#F97316] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#EA580C] transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>List New Car</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Responsive Sidebar */}
          <aside className="lg:col-span-3 rounded-2xl border border-[#E5E7EB] bg-white p-2.5 flex lg:flex-col gap-1 overflow-x-auto">
            {SIDEBAR_ITEMS.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#101820] text-white'
                      : 'text-[#171717] hover:bg-[#F7F8FA]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className={active ? 'text-[#F97316]' : 'text-[#737373]'}>{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        active ? 'bg-white/15 text-white' : 'bg-[#F7F8FA] text-[#737373]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-9 space-y-6">
            {section === 'overview' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <StatsCard
                    label="My Listings"
                    value={myCars.length}
                    icon={<CarFront className="w-5 h-5" />}
                    accent
                  />
                  <StatsCard
                    label="Approved Live"
                    value={myCars.filter((c) => c.status === 'APPROVED').length}
                    icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                  />
                  <StatsCard
                    label="Pending Review"
                    value={myCars.filter((c) => c.status === 'PENDING').length}
                    icon={<Clock className="w-5 h-5 text-amber-600" />}
                  />
                  <StatsCard
                    label="Enquiries Received"
                    value={receivedEnquiries.length}
                    icon={<MessageSquare className="w-5 h-5 text-[#F97316]" />}
                  />
                </div>

                {/* Recent Listings Quick View */}
                <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-extrabold text-[#101820]">Recent Listings</h2>
                    <button
                      type="button"
                      onClick={() => setSection('listings')}
                      className="text-xs font-bold text-[#F97316] hover:underline"
                    >
                      View all
                    </button>
                  </div>
                  {loading ? (
                    <p className="text-sm text-[#737373]">Loading your vehicles...</p>
                  ) : myCars.length === 0 ? (
                    <p className="text-sm text-[#737373]">
                      You haven’t listed a car yet. Click “List New Car” to get started.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#E5E7EB]">
                      {myCars.slice(0, 4).map((car) => (
                        <div key={car.id} className="py-3.5 flex flex-wrap items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5">
                            <img src={car.images[0]} alt={car.model} className="h-14 w-20 rounded-xl object-cover" />
                            <div>
                              <p className="font-bold text-sm text-[#101820]">
                                {car.year} {car.brand} {car.model}
                              </p>
                              <p className="text-xs text-[#737373]">
                                {formatLakhs(car.price)} · {car.views} views · {car.enquiryCount || 0} enquiries
                              </p>
                            </div>
                          </div>
                          <span
                            className={`rounded-full border px-3 py-1 text-xs font-bold ${
                              STATUS_BADGE[car.status] || ''
                            }`}
                          >
                            {car.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {section === 'listings' && (
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                <h2 className="text-lg font-extrabold text-[#101820] mb-4">My Vehicle Listings</h2>
                {myCars.length === 0 ? (
                  <EmptyState
                    title="No listings yet"
                    description="Submit your vehicle through our 6-step form to reach AutoHub buyers."
                    action={
                      <Link to="/sell" className="rounded-xl bg-[#F97316] px-5 py-2.5 text-sm font-bold text-white">
                        Sell Your Car
                      </Link>
                    }
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[#E5E7EB] text-xs uppercase text-[#737373]">
                        <tr>
                          <th className="py-3 pr-4">Vehicle</th>
                          <th className="py-3 px-4">Price</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Stats</th>
                          <th className="py-3 pl-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E7EB]">
                        {myCars.map((car) => (
                          <tr key={car.id}>
                            <td className="py-4 pr-4">
                              <div className="flex items-center gap-3">
                                <img src={car.images[0]} alt={car.model} className="h-12 w-16 rounded-lg object-cover" />
                                <div>
                                  <Link to={`/cars/${car.id}`} className="font-bold text-[#101820] hover:text-[#F97316]">
                                    {car.year} {car.brand} {car.model}
                                  </Link>
                                  <p className="text-xs text-[#737373]">{car.variant}</p>
                                  {car.status === 'REJECTED' && car.rejectionReason && (
                                    <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-red-600">
                                      <XCircle className="w-3.5 h-3.5 shrink-0" />
                                      Reason: {car.rejectionReason}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4 font-bold tabular-nums">{formatLakhs(car.price)}</td>
                            <td className="py-4 px-4">
                              <span
                                className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                                  STATUS_BADGE[car.status] || ''
                                }`}
                              >
                                {car.status}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-xs text-[#737373] tabular-nums">
                              <div className="flex items-center gap-1">
                                <Eye className="w-3.5 h-3.5" /> {car.views}
                              </div>
                              <div>{car.enquiryCount || 0} enquiries</div>
                            </td>
                            <td className="py-4 pl-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEdit(car)}
                                  title="Edit listing"
                                  className="rounded-lg border border-[#E5E7EB] p-2 text-[#101820] hover:border-[#101820]"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                {car.status === 'APPROVED' && (
                                  <button
                                    type="button"
                                    onClick={() => handleStatusChange(car.id, 'SOLD')}
                                    title="Mark as Sold"
                                    className="rounded-lg border border-[#E5E7EB] p-2 text-blue-600 hover:border-blue-600"
                                  >
                                    <CheckCircle2 className="w-4 h-4" />
                                  </button>
                                )}
                                {car.status !== 'ARCHIVED' && (
                                  <button
                                    type="button"
                                    onClick={() => handleStatusChange(car.id, 'ARCHIVED')}
                                    title="Archive listing"
                                    className="rounded-lg border border-[#E5E7EB] p-2 text-[#737373] hover:text-[#101820]"
                                  >
                                    <Archive className="w-4 h-4" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleDeleteListing(car.id)}
                                  title="Delete listing"
                                  className="rounded-lg border border-[#E5E7EB] p-2 text-red-600 hover:border-red-600"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {section === 'saved' && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-[#101820]">Saved Cars ({savedCars.length})</h2>
                {savedCars.length === 0 ? (
                  <EmptyState
                    title="No saved cars yet"
                    description="Save cars from the marketplace to keep track of them here."
                    action={
                      <Link to="/explore" className="rounded-xl bg-[#101820] px-5 py-2.5 text-sm font-bold text-white">
                        Explore Cars
                      </Link>
                    }
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {savedCars.map((car, idx) => (
                      <CarCard key={car.id} car={car} index={idx} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {section === 'enquiries' && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                  <h2 className="text-lg font-extrabold text-[#101820] mb-4">
                    Received Buyer Enquiries ({receivedEnquiries.length})
                  </h2>
                  {receivedEnquiries.length === 0 ? (
                    <p className="text-sm text-[#737373]">No buyer enquiries received yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {receivedEnquiries.map((enq) => (
                        <div key={enq.id} className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="text-sm font-bold text-[#101820]">
                                {enq.buyerName} · <span className="text-[#F97316]">{enq.buyerPhone}</span>
                              </p>
                              <p className="text-xs text-[#737373]">
                                {enq.buyerEmail} · Re: {enq.year} {enq.brand} {enq.model} ({formatRelativeDate(enq.createdAt)})
                              </p>
                            </div>
                            <select
                              value={enq.status}
                              onChange={(e) =>
                                handleEnquiryStatus(enq.id, e.target.value as 'NEW' | 'CONTACTED' | 'CLOSED')
                              }
                              className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs font-bold"
                            >
                              <option value="NEW">NEW</option>
                              <option value="CONTACTED">CONTACTED</option>
                              <option value="CLOSED">CLOSED</option>
                            </select>
                          </div>
                          <p className="text-sm text-[#171717]">{enq.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                  <h2 className="text-lg font-extrabold text-[#101820] mb-4">
                    Sent Enquiries ({sentEnquiries.length})
                  </h2>
                  {sentEnquiries.length === 0 ? (
                    <p className="text-sm text-[#737373]">You haven’t contacted any sellers yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {sentEnquiries.map((enq) => (
                        <div key={enq.id} className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4">
                          <div className="flex items-center justify-between">
                            <Link to={`/cars/${enq.carId}`} className="text-sm font-bold text-[#101820] hover:text-[#F97316]">
                              {enq.year} {enq.brand} {enq.model}
                            </Link>
                            <span className="rounded-full bg-white border border-[#E5E7EB] px-2.5 py-0.5 text-xs font-bold">
                              {enq.status}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#737373]">Seller: {enq.sellerName} · {formatRelativeDate(enq.createdAt)}</p>
                          <p className="mt-2 text-sm text-[#171717]">{enq.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {section === 'profile' && (
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 max-w-xl">
                <h2 className="text-lg font-extrabold text-[#101820] mb-4">Personal Profile</h2>
                <form onSubmit={(e) => handleProfileSave(e, false)} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#101820] mb-1">Full Name</label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#101820] mb-1">Email</label>
                    <input
                      type="email"
                      disabled
                      value={user.email}
                      className="w-full rounded-xl border border-[#E5E7EB] bg-slate-100 px-3.5 py-2.5 text-sm text-[#737373]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1">Phone</label>
                      <input
                        type="tel"
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#101820] mb-1">City</label>
                      <input
                        type="text"
                        value={profileCity}
                        onChange={(e) => setProfileCity(e.target.value)}
                        className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="rounded-xl bg-[#101820] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#F97316] transition-colors"
                  >
                    {savingProfile ? 'Saving...' : 'Save Profile'}
                  </button>
                </form>
              </div>
            )}

            {section === 'settings' && (
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 max-w-xl">
                <h2 className="text-lg font-extrabold text-[#101820] mb-4">Security Settings</h2>
                <form onSubmit={(e) => handleProfileSave(e, true)} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#101820] mb-1">Current Password</label>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#101820] mb-1">New Password</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="rounded-xl bg-[#F97316] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#EA580C] transition-colors"
                  >
                    Update Password
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Listing Modal */}
      <Modal
        open={Boolean(editingCar)}
        onClose={() => setEditingCar(null)}
        title="Edit Listing"
        subtitle={editingCar ? `${editingCar.year} ${editingCar.brand} ${editingCar.model} (Editing resets status to Pending Review)` : ''}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#101820] mb-1">Price (INR)</label>
              <input
                type="number"
                value={editPrice}
                onChange={(e) => setEditPrice(Number(e.target.value))}
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#101820] mb-1">Kilometres ({formatKm(editKm)})</label>
              <input
                type="number"
                value={editKm}
                onChange={(e) => setEditKm(Number(e.target.value))}
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#101820] mb-1">City</label>
            <input
              type="text"
              value={editLocation}
              onChange={(e) => setEditLocation(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#101820] mb-1">Description</label>
            <textarea
              rows={4}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setEditingCar(null)} className="rounded-xl border border-[#E5E7EB] px-4 py-2 text-xs font-bold">
              Cancel
            </button>
            <button type="submit" disabled={savingEdit} className="rounded-xl bg-[#F97316] px-5 py-2 text-xs font-bold text-white">
              {savingEdit ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
