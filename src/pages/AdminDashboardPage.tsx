import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Users,
  CarFront,
  Clock,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Flag,
  Activity,
  Star,
  Image as ImageIcon,
  Search,
} from 'lucide-react';
import type { Car, User, Enquiry, Report, ActivityLog } from '@/types';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatLakhs, formatKm, formatRelativeDate } from '@/lib/format';
import { StatsCard } from '@/components/ui/StatsCard';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';

type AdminTab = 'overview' | 'listings' | 'users' | 'reports' | 'enquiries' | 'activity';

export function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [metrics, setMetrics] = useState({
    totalUsers: 0,
    totalListings: 0,
    pendingListings: 0,
    approvedListings: 0,
    rejectedListings: 0,
    totalEnquiries: 0,
    openReports: 0,
  });
  const [brandBreakdown, setBrandBreakdown] = useState<Array<{ brand: string; count: number }>>([]);
  const [statusBreakdown, setStatusBreakdown] = useState<Array<{ status: string; count: number }>>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  const [listings, setListings] = useState<Car[]>([]);
  const [listingStatusFilter, setListingStatusFilter] = useState('ALL');
  const [listingSearch, setListingSearch] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);

  // Modals
  const [photoCar, setPhotoCar] = useState<Car | null>(null);
  const [rejectCar, setRejectCar] = useState<Car | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const loadAll = async () => {
    if (!user || user.role !== 'ADMIN') return;
    const [ov, ls, us, rp, eq] = await Promise.all([
      apiRequest<{
        metrics: typeof metrics;
        brandBreakdown: typeof brandBreakdown;
        statusBreakdown: typeof statusBreakdown;
        activityLogs: ActivityLog[];
      }>('/api/admin/overview'),
      apiRequest<{ listings: Car[] }>(
        `/api/admin/listings?status=${listingStatusFilter}&search=${encodeURIComponent(listingSearch)}`
      ),
      apiRequest<{ users: User[] }>('/api/admin/users'),
      apiRequest<{ reports: Report[] }>('/api/admin/reports'),
      apiRequest<{ enquiries: Enquiry[] }>('/api/admin/enquiries'),
    ]);
    setMetrics(ov.metrics);
    setBrandBreakdown(ov.brandBreakdown);
    setStatusBreakdown(ov.statusBreakdown);
    setActivityLogs(ov.activityLogs);
    setListings(ls.listings);
    setUsers(us.users);
    setReports(rp.reports);
    setEnquiries(eq.enquiries);
  };

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      loadAll();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.role, listingStatusFilter, listingSearch]);

  const handleModerate = async (
    carId: string,
    payload: { action?: 'APPROVE' | 'REJECT'; rejectionReason?: string; featured?: boolean }
  ) => {
    try {
      await apiRequest(`/api/admin/listings/${carId}/moderate`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      showToast('Moderation action saved.', 'success');
      setRejectCar(null);
      setRejectReason('');
      await loadAll();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Action failed.', 'error');
    }
  };

  const handleUserUpdate = async (targetId: string, patch: { role?: string; status?: string }) => {
    try {
      await apiRequest(`/api/admin/users/${targetId}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      showToast('User updated.', 'success');
      await loadAll();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to update user.', 'error');
    }
  };

  const handleReportStatus = async (reportId: string, status: 'RESOLVED' | 'DISMISSED') => {
    await apiRequest(`/api/admin/reports/${reportId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    showToast(`Report marked ${status}.`, 'success');
    await loadAll();
  };

  if (authLoading) {
    return <div className="min-h-screen pt-32 text-center text-sm text-[#737373]">Verifying permissions...</div>;
  }

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-[#F7F8FA] pt-32 pb-20 px-4">
        <EmptyState
          icon={<ShieldCheck className="w-7 h-7 text-[#2563EB]" />}
          title="Administrator Access Required"
          description="This moderation console is protected server-side and restricted to authorized AutoHub administrators."
          action={
            <Link to="/auth" className="rounded-xl bg-[#101820] px-6 py-3 text-sm font-bold text-white">
              Sign in as Administrator
            </Link>
          }
        />
      </div>
    );
  }

  const maxBrandCount = Math.max(...brandBreakdown.map((b) => b.count), 1);

  return (
    <div className="min-h-screen bg-[#F7F8FA] pt-24 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              <ShieldCheck className="w-4 h-4" />
              Admin Moderation Console
            </span>
            <h1 className="mt-1 text-3xl font-extrabold text-[#101820]">AutoHub Control Center</h1>
          </div>

          {/* Tab Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-[#E5E7EB] bg-white p-1.5">
            {(
              [
                ['overview', 'Overview'],
                ['listings', `Listings (${metrics.pendingListings} pending)`],
                ['users', 'Users'],
                ['reports', `Reports (${metrics.openReports})`],
                ['enquiries', 'Enquiries'],
                ['activity', 'Activity'],
              ] as Array<[AdminTab, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                  tab === id ? 'bg-[#101820] text-white' : 'text-[#737373] hover:text-[#101820]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatsCard label="Total Users" value={metrics.totalUsers} icon={<Users className="w-4 h-4" />} />
          <StatsCard label="Total Listings" value={metrics.totalListings} icon={<CarFront className="w-4 h-4" />} />
          <StatsCard
            label="Pending"
            value={metrics.pendingListings}
            icon={<Clock className="w-4 h-4 text-amber-500" />}
            accent
          />
          <StatsCard
            label="Approved"
            value={metrics.approvedListings}
            icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          />
          <StatsCard
            label="Rejected"
            value={metrics.rejectedListings}
            icon={<XCircle className="w-4 h-4 text-red-500" />}
          />
          <StatsCard
            label="Enquiries"
            value={metrics.totalEnquiries}
            icon={<MessageSquare className="w-4 h-4 text-[#2563EB]" />}
          />
        </div>

        {tab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Animated Brand Distribution Chart */}
            <div className="lg:col-span-7 rounded-2xl border border-[#E5E7EB] bg-white p-6">
              <h2 className="text-base font-extrabold text-[#101820] mb-5">Inventory by Manufacturer</h2>
              <div className="space-y-3.5">
                {brandBreakdown.map((b, i) => (
                  <div key={b.brand} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-[#101820]">{b.brand}</span>
                      <span className="text-[#737373] tabular-nums">{b.count} vehicle(s)</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#F7F8FA] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.round((b.count / maxBrandCount) * 100)}%` }}
                        transition={{ duration: 0.55, delay: i * 0.05 }}
                        className="h-full rounded-full bg-[#F97316]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Status Breakdown & Activity Preview */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                <h2 className="text-base font-extrabold text-[#101820] mb-4">Listing Status Breakdown</h2>
                <div className="grid grid-cols-2 gap-3">
                  {statusBreakdown.map((s) => (
                    <div key={s.status} className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-3.5">
                      <span className="text-[11px] font-bold uppercase text-[#737373]">{s.status}</span>
                      <p className="mt-1 text-2xl font-extrabold text-[#101820] tabular-nums">{s.count}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                <h2 className="text-base font-extrabold text-[#101820] mb-3">Latest Activity</h2>
                <div className="space-y-2.5 text-xs">
                  {activityLogs.slice(0, 5).map((log) => (
                    <div key={log.id} className="flex items-start justify-between gap-2 border-b border-[#E5E7EB] pb-2 last:border-b-0">
                      <div>
                        <span className="font-bold text-[#101820]">{log.actorName}</span>{' '}
                        <span className="text-[#737373]">{log.action.replace(/_/g, ' ').toLowerCase()}</span>
                        {log.details && <p className="text-[#737373] truncate max-w-[240px]">{log.details}</p>}
                      </div>
                      <span className="text-[#737373] shrink-0">{formatRelativeDate(log.createdAt)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'listings' && (
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                {['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'SOLD'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setListingStatusFilter(st)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                      listingStatusFilter === st
                        ? 'bg-[#F97316] text-white'
                        : 'bg-[#F7F8FA] text-[#737373] hover:text-[#101820]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" />
                <input
                  type="search"
                  value={listingSearch}
                  onChange={(e) => setListingSearch(e.target.value)}
                  placeholder="Filter by brand, model, seller..."
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] pl-9 pr-3 py-2 text-xs focus:border-[#F97316] focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E5E7EB] text-xs uppercase text-[#737373]">
                  <tr>
                    <th className="py-3 pr-4">Vehicle & Seller</th>
                    <th className="py-3 px-4">Specs & Price</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 pl-4 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {listings.map((car) => (
                    <tr key={car.id}>
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setPhotoCar(car)}
                            className="relative group shrink-0"
                            title="Review vehicle photographs"
                          >
                            <img src={car.images[0]} alt={car.model} className="h-14 w-20 rounded-xl object-cover" />
                            <span className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/45 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                              <ImageIcon className="w-4 h-4" />
                            </span>
                          </button>
                          <div>
                            <Link to={`/cars/${car.id}`} className="font-bold text-[#101820] hover:text-[#F97316]">
                              {car.year} {car.brand} {car.model}
                            </Link>
                            <p className="text-xs text-[#737373]">{car.variant}</p>
                            <p className="text-xs text-[#737373]">
                              Seller: {car.sellerName} ({car.sellerEmail})
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-xs">
                        <p className="font-extrabold text-sm text-[#101820] tabular-nums">{formatLakhs(car.price)}</p>
                        <p className="text-[#737373]">
                          {formatKm(car.kmDriven)} · {car.fuelType} · {car.location}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <span className="rounded-full bg-[#F7F8FA] border border-[#E5E7EB] px-2.5 py-1 text-xs font-bold">
                          {car.status}
                        </span>
                        {car.rejectionReason && (
                          <p className="text-[11px] text-red-600 mt-1 max-w-[180px]">{car.rejectionReason}</p>
                        )}
                      </td>
                      <td className="py-4 pl-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPhotoCar(car)}
                            className="rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-xs font-semibold hover:border-[#101820]"
                          >
                            Photos ({car.images.length})
                          </button>
                          {car.status !== 'APPROVED' && (
                            <button
                              type="button"
                              onClick={() => handleModerate(car.id, { action: 'APPROVE' })}
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                            >
                              Approve
                            </button>
                          )}
                          {car.status !== 'REJECTED' && (
                            <button
                              type="button"
                              onClick={() => {
                                setRejectCar(car);
                                setRejectReason('');
                              }}
                              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                            >
                              Reject
                            </button>
                          )}
                          {car.status === 'APPROVED' && (
                            <button
                              type="button"
                              onClick={() => handleModerate(car.id, { featured: !car.featured })}
                              title="Toggle Featured"
                              className={`rounded-lg border p-1.5 ${
                                car.featured
                                  ? 'border-[#F97316] bg-[#F97316] text-white'
                                  : 'border-[#E5E7EB] text-[#737373]'
                              }`}
                            >
                              <Star className="w-4 h-4 fill-current" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 overflow-x-auto">
            <h2 className="text-lg font-extrabold text-[#101820] mb-4">Registered Users</h2>
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E7EB] text-xs uppercase text-[#737373]">
                <tr>
                  <th className="py-3 pr-4">Member</th>
                  <th className="py-3 px-4">City / Phone</th>
                  <th className="py-3 px-4">Listings</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3.5 pr-4">
                      <p className="font-bold text-[#101820]">{u.name}</p>
                      <p className="text-xs text-[#737373]">{u.email}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#737373]">
                      {u.city || '—'} · {u.phone || '—'}
                    </td>
                    <td className="py-3.5 px-4 font-bold tabular-nums">{u.listingCount ?? 0}</td>
                    <td className="py-3.5 px-4">
                      <select
                        disabled={u.id === user.id}
                        value={u.role}
                        onChange={(e) => handleUserUpdate(u.id, { role: e.target.value })}
                        className="rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-2.5 py-1 text-xs font-bold disabled:opacity-50"
                      >
                        <option value="USER">USER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        disabled={u.id === user.id}
                        value={u.status}
                        onChange={(e) => handleUserUpdate(u.id, { status: e.target.value })}
                        className="rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-2.5 py-1 text-xs font-bold disabled:opacity-50"
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="SUSPENDED">SUSPENDED</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'reports' && (
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-[#101820]">Listing Reports</h2>
            {reports.length === 0 ? (
              <p className="text-sm text-[#737373]">No listing reports filed.</p>
            ) : (
              reports.map((r) => (
                <div key={r.id} className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Flag className="w-4 h-4 text-red-600" />
                      <Link to={`/cars/${r.carId}`} className="font-bold text-sm text-[#101820] hover:text-[#F97316]">
                        {r.year} {r.brand} {r.model}
                      </Link>
                      <span className="rounded-full bg-white border border-[#E5E7EB] px-2 py-0.5 text-[11px] font-bold">
                        {r.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#101820]">{r.reason}</p>
                    {r.details && <p className="text-xs text-[#737373] mt-0.5">{r.details}</p>}
                  </div>
                  {r.status === 'OPEN' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleReportStatus(r.id, 'RESOLVED')}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        Resolve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReportStatus(r.id, 'DISMISSED')}
                        className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-bold text-[#737373]"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'enquiries' && (
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-3">
            <h2 className="text-lg font-extrabold text-[#101820]">Platform Enquiries Monitor</h2>
            {enquiries.map((e) => (
              <div key={e.id} className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-4">
                <div className="flex flex-wrap justify-between gap-2 text-xs">
                  <span className="font-bold text-[#101820]">
                    {e.buyerName} ({e.buyerEmail}) → {e.sellerName}
                  </span>
                  <span className="font-bold text-[#F97316]">
                    {e.year} {e.brand} {e.model} · {e.status}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-[#171717]">{e.message}</p>
              </div>
            ))}
          </div>
        )}

        {tab === 'activity' && (
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-3">
            <h2 className="text-lg font-extrabold text-[#101820] flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#F97316]" />
              <span>Audit Activity Log</span>
            </h2>
            <div className="divide-y divide-[#E5E7EB]">
              {activityLogs.map((log) => (
                <div key={log.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <span className="font-bold text-[#101820]">{log.actorName}</span>{' '}
                    <span className="rounded bg-[#F7F8FA] border border-[#E5E7EB] px-2 py-0.5 font-mono text-[11px]">
                      {log.action}
                    </span>{' '}
                    <span className="text-[#737373]">{log.details}</span>
                  </div>
                  <span className="text-[#737373] shrink-0">{formatRelativeDate(log.createdAt)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Photo Review Modal */}
      <Modal
        open={Boolean(photoCar)}
        onClose={() => setPhotoCar(null)}
        title={photoCar ? `${photoCar.year} ${photoCar.brand} ${photoCar.model} Photos` : ''}
        subtitle="Inspect uploaded vehicle imagery before approving."
        maxWidth="max-w-3xl"
      >
        {photoCar && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {photoCar.images.map((src, i) => (
              <img key={i} src={src} alt="" className="w-full aspect-[4/3] object-cover rounded-xl border border-[#E5E7EB]" />
            ))}
          </div>
        )}
      </Modal>

      {/* Reject Reason Modal */}
      <Modal
        open={Boolean(rejectCar)}
        onClose={() => setRejectCar(null)}
        title="Reject Listing"
        subtitle={rejectCar ? `Provide a clear reason for rejecting ${rejectCar.year} ${rejectCar.brand} ${rejectCar.model}.` : ''}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (rejectCar) handleModerate(rejectCar.id, { action: 'REJECT', rejectionReason: rejectReason });
          }}
          className="space-y-4"
        >
          <textarea
            rows={3}
            required
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. Please upload clearer daytime exterior photographs and verify odometer reading."
            className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] p-3 text-sm focus:border-[#F97316] focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRejectCar(null)} className="rounded-xl border border-[#E5E7EB] px-4 py-2 text-xs font-bold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-red-600 px-5 py-2 text-xs font-bold text-white">
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

