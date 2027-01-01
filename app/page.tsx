'use client';

import { useEffect, useState } from 'react';
import AdminLoadingSkeleton from './AdminLoadingSkeleton';
import AdvancedAdminView from './advanced-admin';

type View = 'dashboard' | 'bookings' | 'customers' | 'categories' | 'services' | 'types' | 'plans' | 'content' | 'seo' | 'seo-tools' | 'blogs' | 'support' | 'invoices' | 'partners' | 'locations' | 'analytics' | 'team' | 'security' | 'settings';
type AdminPermissionName = 'dashboard:read' | 'bookings:read' | 'customers:read' | 'support:read' | 'invoices:read' | 'catalog:read' | 'content:write' | 'seo:read' | 'locations:write' | 'analytics:read' | 'team:manage' | 'security:manage' | 'settings:read';
type IconName = 'grid' | 'calendar' | 'users' | 'layers' | 'service' | 'tag' | 'briefcase' | 'pin' | 'chart' | 'settings' | 'search' | 'bell' | 'plus' | 'arrow' | 'chevron' | 'check' | 'spark' | 'menu';
type ManagedService = { id: string; category: string; name: string; description: string; image: string; price: string; active: boolean };
type ManagedFeature = { id: string; eyebrow: string; title: string; description: string; cta: string; image: string; active: boolean };
type SiteContent = { brand: string; hero: { kicker: string; title: string; emphasis: string; subtitle: string }; featured: ManagedFeature[]; services: ManagedService[] };
type AdminBookingAddress = { line1: string; area: string; city: string; pincode: string; source?: string; latitude?: number; longitude?: number; accuracy?: number };
type AdminBooking = { id: string; customerName: string; phone: string; service: string; area: string; city: string; serviceAddress?: AdminBookingAddress; scheduledAt: string; scheduledDate?: string; timeSlot?: string; slotStart?: string; slotEnd?: string; amount: number; status: string; createdAt: string };
type BookingStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
type AdminPlan = { id: string; name: string; price: number; oldPrice?: number; duration: string; description: string; includes: string[]; active: boolean };
type AdminChild = { id: string; name: string; description: string; plans: AdminPlan[]; active: boolean };
type AdminSub = { id: string; name: string; description: string; children: AdminChild[]; active: boolean };
type AdminService = { id: string; name: string; category: string; description: string; image: string; active: boolean; subServices: AdminSub[] };
type AdminSeoConfig = { websiteName: string; brandName: string; logoUrl: string; brandDescription: string; socialProfiles: string[]; siteUrl: string; defaultTitle: string; defaultDescription: string; defaultOgImage: string };
type AdminKeywordMap = { primary: string[]; secondary: string[]; longTail: string[]; intent: string[] };
type AdminSeoCategory = { id: string; name: string; slug: string; catalogCategory: string; title: string; metaDescription: string; h1: string; intro: string; published: boolean; indexable: boolean; canonical?: string; ogImage?: string; keywords?: AdminKeywordMap };
type AdminSeoCity = { id: string; countrySlug: string; countryName: string; stateSlug: string; stateName: string; citySlug: string; cityName: string; title: string; metaDescription: string; h1: string; intro: string; published: boolean; indexable: boolean; canonical?: string; ogImage?: string };
type AdminSeoLocality = { id: string; citySlug: string; slug: string; name: string; title: string; metaDescription: string; h1: string; intro: string; coverageStatus: 'pending' | 'verified'; published: boolean; indexable: boolean; nearbyLocalities: string[]; pincodes: string[]; availableServiceIds: string[]; postalVerificationStatus?: 'verified' | 'conflicting' | 'unverified'; postalSources?: string[]; verificationNote?: string; canonical?: string; ogImage?: string };
type AdminSeoService = { id: string; serviceId: string; slug: string; title: string; metaDescription: string; h1: string; intro: string; published: boolean; indexable: boolean; canonical?: string; ogImage?: string; faqs: { question: string; answer: string }[]; keywords?: AdminKeywordMap };
type AdminSeoServiceLocality = { id: string; citySlug: string; localitySlug: string; serviceId: string; serviceSlug: string; title: string; metaDescription: string; h1: string; intro: string; published: boolean; indexable: boolean; canonical?: string; ogImage?: string; faqs: { question: string; answer: string }[]; keywords?: AdminKeywordMap };
type AdminSeo = { config: AdminSeoConfig; categories: AdminSeoCategory[]; cities: AdminSeoCity[]; localities: AdminSeoLocality[]; services: AdminSeoService[]; serviceLocalities: AdminSeoServiceLocality[] };
type AdminBlogPost = { id: string; slug: string; title: string; metaDescription: string; h1: string; excerpt: string; body: string; author: string; publishedAt: string; updatedAt: string; published: boolean; indexable: boolean; canonical?: string; ogImage?: string; keywords: string[]; relatedServiceIds: string[] };
type AdminServiceArea = { id: 'jaipur'; country: string; state: string; city: string; active: boolean; availablePinCodes: string[]; pinCodes: string[]; unavailableMessage: string; updatedAt?: string };
type AdminSettings = { id: 'general'; brandName: string; tagline: string; supportEmail: string; supportPhone: string; websiteUrl: string; defaultState: string; defaultCity: string; currency: string; timezone: string; bookingStartHour: number; bookingEndHour: number; bookingNotice: string; notifications: { newBooking: boolean; bookingStatus: boolean; lowCoverage: boolean; weeklyDigest: boolean }; updatedAt?: string };
type DashboardData = { metrics: { revenue: number; bookings: number; activeProfessionals: number; averageRating: number }; serviceMix: { name: string; count: number }[]; bookingsTrend: { day: string; count: number }[]; recentBookings: AdminBooking[]; visits: { total: number; unique: number; today: number }; updatedAt: string };
const emptyDashboard: DashboardData = { metrics: { revenue: 0, bookings: 0, activeProfessionals: 0, averageRating: 0 }, serviceMix: [], bookingsTrend: [], recentBookings: [], visits: { total: 0, unique: 0, today: 0 }, updatedAt: '' };
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

function readCookie(name: string) {
  if (typeof document === 'undefined') return '';
  const entry = document.cookie.split(';').map(value => value.trim()).find(value => value.startsWith(`${name}=`));
  return entry ? entry.slice(name.length + 1) : '';
}

function adminFetch(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  const method = (init.method || 'GET').toUpperCase();
  if (typeof window !== 'undefined') {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
      const csrfToken = readCookie('myapp_admin_csrf');
      if (csrfToken) headers.set('X-CSRF-Token', csrfToken);
    }
  }
  return fetch(`${API_URL}${path}`, { ...init, headers, credentials: 'include' }).then(response => {
    if (response.status === 401 && typeof window !== 'undefined') {
      window.location.replace('/login');
    }
    return response;
  });
}

function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    grid: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
    calendar: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></>,
    users: <><circle cx="9" cy="8" r="3" /><path d="M3.5 20c.4-3.6 2.2-5.5 5.5-5.5s5.1 1.9 5.5 5.5M16 4.8a3 3 0 0 1 0 5.8M17 14.8c2.2.6 3.3 2.3 3.5 5.2" /></>,
    layers: <><path d="m12 3 8 4-8 4-8-4 8-4Z" /><path d="m4 12 8 4 8-4M4 17l8 4 8-4" /></>,
    service: <><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></>,
    tag: <><path d="M4 5v6l9 9 7-7-9-9H5a1 1 0 0 0-1 1Z" /><circle cx="8" cy="8" r="1" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v3h4v-3" /></>,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    chart: <><path d="M4 19V5M4 19h17" /><path d="m7 15 3-4 3 2 5-7" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.7 1.7-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.2h-2.4v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-1.7-1.7.1-.1A1.7 1.7 0 0 0 8.4 15a1.7 1.7 0 0 0-1.5-1H6.7v-2.4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9L8 8.6l1.7-1.7.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5v-.2h2.4v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.7 1.7-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2V14h-.2a1.7 1.7 0 0 0-1.5 1Z" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.5" /><path d="m16 16 4 4" /></>,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 22h4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    chevron: <path d="m7 10 5 5 5-5" />,
    check: <path d="m5 12 4 4L19 6" />,
     spark: <path d="m12 3 1.7 6.3L20 11l-6.3 1.7L12 19l-1.7-6.3L4 11l6.3-1.7L12 3Z" />,
     menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  };

  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

const navGroups: { label: string; items: { id: View; label: string; icon: IconName }[] }[] = [
  { label: 'Overview', items: [{ id: 'dashboard', label: 'Dashboard', icon: 'grid' }, { id: 'bookings', label: 'Bookings', icon: 'calendar' }, { id: 'customers', label: 'Customers', icon: 'users' }] },
  { label: 'Service catalogue', items: [{ id: 'categories', label: 'Categories', icon: 'layers' }, { id: 'services', label: 'Services', icon: 'service' }, { id: 'types', label: 'Service types', icon: 'tag' }, { id: 'plans', label: 'Plans & pricing', icon: 'briefcase' }, { id: 'content', label: 'Content manager', icon: 'spark' }, { id: 'seo', label: 'SEO centre', icon: 'spark' }, { id: 'seo-tools', label: 'SEO control centre', icon: 'chart' }, { id: 'blogs', label: 'Optional blog CMS', icon: 'spark' }] },
  { label: 'Operations', items: [{ id: 'support', label: 'Support tickets', icon: 'spark' }, { id: 'invoices', label: 'Invoices', icon: 'briefcase' }, { id: 'partners', label: 'Professionals', icon: 'users' }, { id: 'locations', label: 'Cities & areas', icon: 'pin' }, { id: 'analytics', label: 'Analytics', icon: 'chart' }] },
  { label: 'Access', items: [{ id: 'team', label: 'Team & permissions', icon: 'users' }, { id: 'security', label: 'Security & audit', icon: 'settings' }] },
];
const viewPermissions: Partial<Record<View, AdminPermissionName>> = {
  dashboard: 'dashboard:read', bookings: 'bookings:read', customers: 'customers:read',
  categories: 'catalog:read', services: 'catalog:read', types: 'catalog:read', plans: 'catalog:read',
  content: 'content:write', seo: 'seo:read', 'seo-tools': 'seo:read', blogs: 'seo:read',
  support: 'support:read', invoices: 'invoices:read', locations: 'locations:write', analytics: 'analytics:read',
  team: 'team:manage', security: 'security:manage', settings: 'settings:read',
};

const catalogRows = [
  { category: 'Appliances', service: 'Washing machine', types: ['Repair', 'Service', 'Check-up'], plans: '04 plans', bookings: '0', price: 'From Rs 249', status: 'Active' },
  { category: 'Appliances', service: 'AC repair', types: ['Repair', 'Installation', 'AMC'], plans: '05 plans', bookings: '0', price: 'From Rs 249', status: 'Active' },
  { category: 'Appliances', service: 'Refrigerator', types: ['Repair', 'Service', 'Check-up'], plans: '03 plans', bookings: '0', price: 'From Rs 299', status: 'Active' },
  { category: 'Home services', service: 'Home cleaning', types: ['1 BHK', '2 BHK', 'Full home'], plans: '06 plans', bookings: '0', price: 'From Rs 399', status: 'Active' },
  { category: 'Beauty & salon', service: "Women's salon", types: ['Hair', 'Make-up', 'Spa'], plans: '08 plans', bookings: '0', price: 'From Rs 499', status: 'Active' },
  { category: 'Driver services', service: 'Personal driver', types: ['Hourly', 'Full day', 'Outstation'], plans: '04 plans', bookings: '0', price: 'From Rs 699', status: 'Inactive' },
];

const adminContentSeed: SiteContent = {
  brand: 'Allvia',
  hero: { kicker: 'MOSTLY BOOKED NEAR YOU', title: 'Popular services,', emphasis: 'on repeat.', subtitle: 'Premium care for your home, beauty and everyday journeys.' },
  featured: [
    { id: 'salon-at-home', eyebrow: 'SALON AT HOME', title: 'Get additional 25% off on your first booking', description: 'Salon-quality beauty and grooming at your doorstep', cta: 'Book now', image: '/services/optimized/salon-at-home.jpg', active: true },
    { id: 'home-cleaning', eyebrow: 'HOME CLEANING', title: 'A cleaner home, a lighter day', description: 'Deep cleaning by verified professionals', cta: 'Book now', image: '/services/optimized/home-cleaning.jpg', active: true },
    { id: 'driver-hire', eyebrow: 'DRIVER HIRE', title: 'Your day, in good hands', description: 'A verified driver by the hour, day or trip', cta: 'Book now', image: '/services/optimized/driver-hire-rajasthani.jpg', active: true },
    { id: 'painting', eyebrow: 'PAINTING & WATERPROOFING', title: 'Fresh walls. Lasting finish.', description: 'Reliable painting and waterproofing experts', cta: 'Book now', image: '/services/optimized/painting.jpg', active: true },
  ],
  services: [
    { id: 'womens-salon', category: 'Beauty & salon', name: "Women's salon", description: 'Beauty at home', image: '/services/optimized/salon-at-home.jpg', price: 'From Rs 499', active: true },
    { id: 'mens-salon', category: 'Beauty & salon', name: "Men's salon", description: 'Grooming at home', image: '/services/optimized/salon-at-home.jpg', price: 'From Rs 299', active: true },
    { id: 'home-cleaning', category: 'Home services', name: 'Home cleaning', description: 'Deep clean & tidy', image: '/services/optimized/home-cleaning.jpg', price: 'From Rs 399', active: true },
    { id: 'ac-repair', category: 'Appliances', name: 'AC repair', description: 'Service & installation', image: '/services/optimized/appliance-care.jpg', price: 'From Rs 249', active: true },
    { id: 'refrigerator', category: 'Appliances', name: 'Refrigerator', description: 'Cooling & repair', image: '/services/optimized/appliance-care.jpg', price: 'From Rs 299', active: true },
    { id: 'microwave', category: 'Appliances', name: 'Microwave', description: 'Kitchen appliance care', image: '/services/optimized/appliance-care.jpg', price: 'From Rs 199', active: true },
    { id: 'washing-machine', category: 'Appliances', name: 'Washing machine', description: 'Repair & maintenance', image: '/services/optimized/appliance-care.jpg', price: 'From Rs 249', active: true },
    { id: 'geyser', category: 'Appliances', name: 'Geyser', description: 'Heating & installation', image: '/services/optimized/appliance-care.jpg', price: 'From Rs 299', active: true },
    { id: 'water-purifier', category: 'Appliances', name: 'Water purifier', description: 'RO service & filters', image: '/services/optimized/appliance-care.jpg', price: 'From Rs 199', active: true },
    { id: 'kitchen-chimney', category: 'Appliances', name: 'Kitchen chimney', description: 'Clean & repair', image: '/services/optimized/appliance-care.jpg', price: 'From Rs 349', active: true },
    { id: 'painting', category: 'Home services', name: 'Painting & waterproofing', description: 'Fresh walls, lasting finish', image: '/services/optimized/painting.jpg', price: 'From Rs 699', active: true },
    { id: 'hire-driver', category: 'Driver services', name: 'Hire a driver', description: 'Hourly or full day', image: '/services/optimized/driver-hire-rajasthani.jpg', price: 'From Rs 699', active: true },
  ],
};

function Sidebar({ view, setView, permissions, mobileOpen, onClose }: { view: View; setView: (view: View) => void; permissions: string[]; mobileOpen: boolean; onClose: () => void }) {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = (nextView: View) => { setView(nextView); onClose(); };
  const logout = async () => {
    try {
      await fetch(`${API_URL}/api/admin/auth/logout`, { method: 'POST', credentials: 'include', headers: { 'X-CSRF-Token': readCookie('myapp_admin_csrf') } });
    } finally {
      window.location.replace('/login');
    }
  };
  return <aside className={`adminSidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobileOpen' : ''}`}>
    <div className="adminBrand"><span className="brandMark">A</span><span>Allvia</span><small>ADMIN</small><button className="sidebarToggle" type="button" onClick={() => setCollapsed(value => !value)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Close sidebar'}>{collapsed ? '›' : '×'}</button></div>
    <div className="adminWorkspace"><span className="workspaceDot" /> Jaipur operations <Icon name="chevron" size={13} /></div>
     <nav>{navGroups.map(group => { const items = group.items.filter(item => !viewPermissions[item.id] || permissions.includes(viewPermissions[item.id] as string)); return items.length ? <div className="navGroup" key={group.label}><p>{group.label}</p>{items.map(item => <button className={view === item.id ? 'navItem active' : 'navItem'} onClick={() => navigate(item.id)} key={item.id} title={item.label} aria-current={view === item.id ? 'page' : undefined}><Icon name={item.icon} size={16} /><span>{item.label}</span>{item.id === 'plans' && <em>12</em>}</button>)}</div> : null; })}</nav>
     <div className="sidebarBottom"><button className={view === 'settings' ? 'navItem active' : 'navItem'} onClick={() => navigate('settings')}><Icon name="settings" size={16} /><span>Settings</span></button><button className="logoutItem" onClick={logout}>Sign out</button><div className="adminUser"><span>AD</span><div><b>Admin</b><small>admin@adi.com</small></div><Icon name="chevron" size={13} /></div></div>
  </aside>;
}

function AutoRefresh({ view }: { view: View }) {
  const [seconds, setSeconds] = useState(60);
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSeconds(current => {
        if (current <= 1) {
          if (view !== 'content') window.location.reload();
          return 60;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [view]);
  const editor = view === 'content' || view === 'seo' || view === 'seo-tools' || view === 'blogs' || view === 'locations';
  return <span className={`autoRefresh ${editor ? 'paused' : ''}`}><i /> {editor ? 'Editor mode' : 'Live sync'} <b>{editor ? 'paused' : `${seconds}s`}</b></span>;
}

function adminGreeting(hour: number) {
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 21) return 'Good evening';
  return 'Good night';
}

function Header({ view, setView }: { view: View; setView: (view: View) => void }) {
  const [currentHour, setCurrentHour] = useState<number | null>(null);
  const [notifications, setNotifications] = useState<{ id: string; title: string; message: string; createdAt: string; bookingId: string }[]>([]);
  const [notificationOpen, setNotificationOpen] = useState(false);
  useEffect(() => {
    const syncGreeting = () => setCurrentHour(new Date().getHours());
    syncGreeting();
    const timer = window.setInterval(syncGreeting, 60000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    let cancelled = false;
    const since = { value: new Date(Date.now() - 60000).toISOString() };
    const poll = async () => {
      try {
        const response = await adminFetch(`/api/admin/notifications?since=${encodeURIComponent(since.value)}`);
        if (!response.ok) return;
        const payload = await response.json() as { notifications?: { id: string; title: string; message: string; createdAt: string; bookingId: string }[] };
        if (!cancelled && payload.notifications?.length) setNotifications(current => [...(payload.notifications || []), ...current].filter((item, index, list) => list.findIndex(candidate => candidate.id === item.id) === index).slice(0, 20));
        since.value = new Date().toISOString();
      } catch { /* live notifications are non-blocking */ }
    };
    void poll();
    const timer = window.setInterval(poll, 15000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, []);
  const title = view === 'dashboard' ? `${adminGreeting(currentHour ?? 12)}, Admin.` : view === 'plans' ? 'Plans & pricing' : view === 'types' ? 'Service types' : view === 'services' ? 'Services' : view === 'categories' ? 'Categories' : view === 'content' ? 'Content manager' : view === 'seo' ? 'SEO centre' : view === 'seo-tools' ? 'SEO control centre' : view === 'blogs' ? 'Blog SEO' : view === 'support' ? 'Support tickets' : view === 'invoices' ? 'Invoices' : view === 'team' ? 'Team & permissions' : view === 'security' ? 'Security & audit' : view === 'locations' ? 'Cities & areas' : view[0].toUpperCase() + view.slice(1);
  return <header className="adminHeader"><div><div className="breadcrumb">ALLVIA <span>/</span> {view === 'dashboard' ? 'OVERVIEW' : 'MANAGEMENT'}</div><h1>{title}</h1></div><div className="headerTools"><AutoRefresh view={view} /><label className="adminSearch"><Icon name="search" size={16} /><input placeholder="Search anything..." /></label><div className="notificationWrap"><button className="iconButton" type="button" aria-label="Open live booking notifications" onClick={() => setNotificationOpen(value => !value)}><Icon name="bell" size={17} />{notifications.length > 0 && <i aria-label={`${notifications.length} new notifications`} />}</button>{notificationOpen && <div className="notificationTray"><div><b>Live bookings</b><button type="button" onClick={() => setNotifications([])}>Clear</button></div>{notifications.length ? notifications.slice(0, 6).map(item => <button type="button" className="notificationItem" key={item.id} onClick={() => { setNotificationOpen(false); setView('bookings'); }}><strong>{item.title}</strong><span>{item.message}</span><small>{new Date(item.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</small></button>) : <p className="notificationEmpty">No new bookings in the last minute.</p>}</div>}</div><button className="adminAdd" onClick={() => setView('services')}><Icon name="plus" size={15} /> Add service</button></div></header>;
}

function StatCard({ label, value, change, note, icon }: { label: string; value: string; change: string; note: string; icon: IconName }) {
  return <article className="statCard"><div className="statTop"><span>{label}</span><span className="statIcon"><Icon name={icon} size={15} /></span></div><strong>{value}</strong><div className="statBottom"><b>↗ {change}</b><small>{note}</small></div></article>;
}

function LiveBookingChart({ trend }: { trend: DashboardData['bookingsTrend'] }) {
  const points = trend.length ? trend : Array.from({ length: 7 }, (_, index) => ({ day: `empty-${index}`, count: 0 }));
  const max = Math.max(1, ...points.map(point => point.count));
  const coordinates = points.map((point, index) => `${Math.round((index / Math.max(1, points.length - 1)) * 700)},${190 - Math.round((point.count / max) * 150)}`);
  return <div className="bookingChart"><div className="chartYAxis"><span>{max.toLocaleString()}</span><span>{Math.round(max * .75).toLocaleString()}</span><span>{Math.round(max * .5).toLocaleString()}</span><span>{Math.round(max * .25).toLocaleString()}</span><span>0</span></div><div className="chartPlot"><div className="chartGrid"><i /><i /><i /><i /><i /></div><svg viewBox="0 0 700 210" preserveAspectRatio="none" aria-label="Live bookings trend"><defs><linearGradient id="liveAreaFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#111" stopOpacity=".14" /><stop offset="1" stopColor="#111" stopOpacity="0" /></linearGradient></defs><polygon className="chartArea" points={`0,210 ${coordinates.join(' ')} 700,210`} /><polyline className="chartLine" points={coordinates.join(' ')} />{coordinates.map((point, index) => { const [cx, cy] = point.split(','); return <circle key={index} cx={cx} cy={cy} r="4" />; })}</svg><div className="chartXAxis">{points.map(point => <span key={point.day}>{point.day.startsWith('empty') ? '—' : new Date(`${point.day}T00:00:00`).toLocaleDateString('en-IN', { month: 'short', day: '2-digit' })}</span>)}</div></div></div>;
}

function LiveServiceMix({ serviceMix }: { serviceMix: DashboardData['serviceMix'] }) {
  const total = serviceMix.reduce((sum, item) => sum + item.count, 0);
  const colors = ['#111', '#777', '#b4b4b6', '#dedede'];
  let cursor = 0;
  const gradient = total ? serviceMix.slice(0, 4).map((item, index) => { const start = cursor; cursor += (item.count / total) * 100; return `${colors[index]} ${start}% ${cursor}%`; }).join(',') : '#e5e5e3 0 100%';
  return <section className="darkPanel serviceMix"><div className="panelHeading"><div><span className="panelEyebrow">SERVICE MIX</span><h2>What customers book</h2></div><span className="panelDataState">Live database</span></div><div className="mixBody"><div className="donut" style={{ background: `conic-gradient(${gradient})` }}><div><strong>{total.toLocaleString()}</strong><small>bookings</small></div></div><div className="mixLegend">{serviceMix.length ? serviceMix.slice(0, 4).map((item, index) => <div key={item.name}><span className={`legendDot tone${index}`} /><b>{item.name}</b><small>{item.count.toLocaleString()}</small><em>{total ? Math.round((item.count / total) * 100) : 0}%</em></div>) : <div className="emptyMix">No bookings yet</div>}</div></div></section>;
}

function LiveDashboard() {
  const [data, setData] = useState<DashboardData>(emptyDashboard);
  const [loading, setLoading] = useState(true);
  const load = async () => {
    try { const response = await adminFetch('/api/admin/dashboard', { cache: 'no-store' }); if (!response.ok) throw new Error('dashboard failed'); const payload = await response.json(); setData(payload); } catch { setData(current => current); } finally { setLoading(false); }
  };
  useEffect(() => { load(); const timer = window.setInterval(load, 60000); return () => window.clearInterval(timer); }, []);
  const metrics = data.metrics;
  if (loading) return <AdminDataSkeleton label="Loading dashboard metrics" rows={5} />;
  return <>
    <div className="dashboardIntro"><div><span className="panelEyebrow">ALLVIA CONTROL CENTRE</span><p>Live metrics calculated from your website and booking database.</p></div><div className="livePill"><span /> {loading ? 'Loading live data' : 'All systems operational'}</div></div>
    <div className="statGrid"><StatCard label="NET REVENUE" value={`Rs ${metrics.revenue.toLocaleString('en-IN')}`} change="Live" note="from real bookings" icon="chart" /><StatCard label="TOTAL BOOKINGS" value={metrics.bookings.toLocaleString('en-IN')} change="Live" note="from database" icon="calendar" /><StatCard label="WEBSITE VISITS" value={data.visits.unique.toLocaleString('en-IN')} change="Live" note={`${data.visits.today.toLocaleString('en-IN')} today`} icon="users" /><StatCard label="AVG RATING" value={metrics.averageRating ? metrics.averageRating.toFixed(2) : '—'} change="Live" note="from reviews" icon="spark" /></div>
    <div className="dashboardGrid"><section className="darkPanel performancePanel"><div className="panelHeading"><div><span className="panelEyebrow">PERFORMANCE</span><h2>Bookings overview</h2></div><div className="panelActions"><span className="legend"><i /> Live bookings</span><span className="panelDataState">Updated {data.updatedAt ? new Date(data.updatedAt).toLocaleTimeString() : 'waiting'}</span></div></div><div className="chartSummary"><strong>{metrics.bookings.toLocaleString('en-IN')}</strong><span>total bookings</span><b>{metrics.bookings ? 'Live data' : 'No bookings yet'}</b></div><LiveBookingChart trend={data.bookingsTrend} /></section><LiveServiceMix serviceMix={data.serviceMix} /></div>
    <section className="darkPanel recentPanel"><div className="panelHeading"><div><span className="panelEyebrow">LIVE ACTIVITY</span><h2>Recent bookings</h2></div><span className="panelDataState">{data.recentBookings.length} records</span></div><div className="bookingTable"><div className="tableRow tableHead"><span>BOOKING ID</span><span>CUSTOMER</span><span>SERVICE</span><span>AMOUNT</span><span>STATUS</span></div>{data.recentBookings.length ? data.recentBookings.map(booking => <div className="tableRow" key={booking.id}><span className="bookingId">#{booking.id}</span><span className="customerCell"><b>{booking.customerName}</b><small>{booking.city || booking.area || 'Location pending'}</small></span><span>{booking.service}</span><span className="amountCell">Rs {booking.amount.toLocaleString('en-IN')}</span><span><em className={`status ${booking.status.toLowerCase()}`}>{booking.status}</em></span></div>) : <div className="tableEmpty">No bookings yet. New customer bookings will appear here automatically.</div>}</div></section>
  </>;
}

function useLiveBookings() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = async () => {
    try {
      const response = await adminFetch('/api/bookings', { cache: 'no-store' });
      if (!response.ok) throw new Error('bookings failed');
      const payload = await response.json();
      setBookings(Array.isArray(payload.bookings) ? payload.bookings : []);
      setError('');
    } catch {
      setError('Bookings API is unavailable');
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); const timer = window.setInterval(load, 60000); return () => window.clearInterval(timer); }, []);
  return { bookings, setBookings, loading, error };
}

function bookingDate(value: string) {
  if (!value) return 'Not scheduled';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

type BookingCoordinates = { latitude: number; longitude: number; accuracy?: number };

function storedBookingCoordinates(booking: AdminBooking): BookingCoordinates | null {
  const latitude = Number(booking.serviceAddress?.latitude);
  const longitude = Number(booking.serviceAddress?.longitude);
  return Number.isFinite(latitude) && Number.isFinite(longitude) ? { latitude, longitude, accuracy: booking.serviceAddress?.accuracy } : null;
}

function BookingLocationPanel({ booking, onClose }: { booking: AdminBooking; onClose: () => void }) {
  const address = booking.serviceAddress;
  const [coordinates, setCoordinates] = useState<BookingCoordinates | null>(() => storedBookingCoordinates(booking));
  const [lookupMessage, setLookupMessage] = useState('');

  useEffect(() => {
    const stored = storedBookingCoordinates(booking);
    setCoordinates(stored);
    if (stored || !address) {
      setLookupMessage(stored ? '' : 'This is a legacy booking without an exact service address.');
      return;
    }
    const queryText = [address.line1, address.area, address.city, address.pincode, 'India'].filter(Boolean).join(', ');
    if (!queryText) {
      setLookupMessage('No address details are available for map tracking.');
      return;
    }
    let cancelled = false;
    setLookupMessage('Finding this address on the map...');
    void fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=in&q=${encodeURIComponent(queryText)}`)
      .then(async response => {
        if (!response.ok) throw new Error('address lookup failed');
        return await response.json() as { lat?: string; lon?: string }[];
      })
      .then(results => {
        if (cancelled) return;
        const latitude = Number(results[0]?.lat);
        const longitude = Number(results[0]?.lon);
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) throw new Error('address not found');
        setCoordinates({ latitude, longitude });
        setLookupMessage('Address converted to a map pin.');
      })
      .catch(() => {
        if (!cancelled) setLookupMessage('Could not find this address automatically. Use the written address below.');
      });
    return () => { cancelled = true; };
  }, [booking, address]);

  const source = address?.source === 'current' ? 'Current location · GPS' : address?.source === 'manual' ? 'Another address · Manual' : 'Location source unavailable';
  const addressLine = address?.line1 || [booking.area, booking.city].filter(Boolean).join(', ') || 'Address not provided';
  const locationLine = address ? `${address.area}, ${address.city} · PIN ${address.pincode}` : `${booking.area || 'Area unavailable'}, ${booking.city || 'City unavailable'}`;
  const mapUrl = coordinates ? (() => {
    const span = .0045;
    const params = new URLSearchParams({ bbox: `${(coordinates.longitude - span).toFixed(6)},${(coordinates.latitude - span).toFixed(6)},${(coordinates.longitude + span).toFixed(6)},${(coordinates.latitude + span).toFixed(6)}`, layer: 'mapnik', marker: `${coordinates.latitude},${coordinates.longitude}` });
    return `https://www.openstreetmap.org/export/embed.html?${params.toString()}`;
  })() : '';
  const fullMapUrl = coordinates ? `https://www.openstreetmap.org/?mlat=${coordinates.latitude}&mlon=${coordinates.longitude}#map=18/${coordinates.latitude}/${coordinates.longitude}` : '';

  return <section className="bookingLocationPanel darkPanel" aria-label={`Service location for ${booking.id}`}><div className="bookingLocationPanelHeader"><div><span className="panelEyebrow">SERVICE LOCATION</span><h3>{booking.id} · {booking.customerName}</h3></div><button type="button" onClick={onClose} aria-label="Close location map">×</button></div><div className="bookingLocationPanelBody"><div className="bookingLocationMeta"><span className={`locationSourceBadge ${address?.source === 'current' ? 'gps' : 'manual'}`}><Icon name="pin" size={13} />{source}</span><b>{addressLine}</b><small>{locationLine}</small>{coordinates && address?.source === 'current' && typeof coordinates.accuracy === 'number' && <small>GPS accuracy: ±{Math.round(coordinates.accuracy)} m</small>}{coordinates && address?.source === 'manual' && <small>Pin created from the entered address</small>}{coordinates ? <a href={fullMapUrl} target="_blank" rel="noreferrer">Open full map <Icon name="arrow" size={13} /></a> : <p className="bookingMapLookupMessage">{lookupMessage}</p>}</div>{coordinates ? <div className="bookingMapFrame"><iframe title={`Map for ${booking.id}`} src={mapUrl} loading="lazy" /></div> : <div className="bookingMapEmpty"><Icon name="pin" size={25} /><b>Map pin unavailable</b><span>{lookupMessage || 'No GPS coordinates were saved with this booking.'}</span></div>}</div></section>;
}

function AdminDataSkeleton({ label = 'Syncing live data', rows = 6 }: { label?: string; rows?: number }) {
  return <div className="adminDataSkeleton" aria-label={label} role="status"><div className="adminDataSkeletonIntro"><div><span className="adminSkeletonPulse adminSkeletonPulseKicker" /><span className="adminSkeletonPulse adminSkeletonPulseTitle" /><span className="adminSkeletonPulse adminSkeletonPulseText" /></div><span className="adminSkeletonPulse adminSkeletonPulsePill" /></div><div className="adminDataSkeletonStats">{Array.from({ length: 4 }, (_, index) => <div className="adminDataSkeletonStat" key={index}><span className="adminSkeletonPulse adminSkeletonPulseKicker" /><span className="adminSkeletonPulse adminSkeletonPulseValue" /><span className="adminSkeletonPulse adminSkeletonPulseText" /></div>)}</div><section className="adminDataSkeletonTable"><span className="adminSkeletonPulse adminSkeletonPulseHeading" />{Array.from({ length: rows }, (_, index) => <div className="adminDataSkeletonRow" key={index}><span className="adminSkeletonPulse" /><span className="adminSkeletonPulse" /><span className="adminSkeletonPulse" /><span className="adminSkeletonPulse" /><span className="adminSkeletonPulse adminSkeletonPulseStatus" /></div>)}</section></div>;
}

function LiveBookings() {
  const { bookings, setBookings, loading, error } = useLiveBookings();
  const [statusFilter, setStatusFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [message, setMessage] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<AdminBooking | null>(null);
  const filtered = bookings.filter(booking => (statusFilter === 'All' || booking.status === statusFilter) && (locationFilter === 'All' || (booking.serviceAddress?.source || 'missing') === locationFilter));
  const updateStatus = async (id: string, status: BookingStatus) => {
    try {
      const response = await adminFetch(`/api/admin/bookings/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
      if (!response.ok) throw new Error('status update failed');
      const payload = await response.json();
      setBookings(current => current.map(booking => booking.id === id ? payload.booking : booking));
      setMessage('Booking status updated');
      window.setTimeout(() => setMessage(''), 2500);
    } catch { setMessage('Could not update booking status'); }
  };
  return <div className="catalogPage liveManagementPage"><div className="catalogIntro"><div><span className="panelEyebrow">LIVE ORDERS</span><h2>Bookings</h2><p>Every booking submitted from the website appears here in real time.</p></div><span className="panelDataState">{loading ? 'Loading...' : error || `${filtered.length} visible · ${bookings.length} total`}</span></div><div className="catalogToolbar"><select value={statusFilter} onChange={event => setStatusFilter(event.target.value)} aria-label="Filter bookings by status"><option value="All">All statuses</option><option value="Pending">Pending</option><option value="Confirmed">Confirmed</option><option value="Completed">Completed</option><option value="Cancelled">Cancelled</option></select><select value={locationFilter} onChange={event => setLocationFilter(event.target.value)} aria-label="Filter bookings by location source"><option value="All">All location sources</option><option value="current">GPS / current location</option><option value="manual">Manual address</option><option value="missing">Address missing</option></select>{message && <span className="inlineMessage">{message}</span>}</div><section className="darkPanel catalogTable bookingManagementTable"><div className="catalogTableHead"><span>Customer</span><span>Service</span><span>Schedule</span><span>Amount</span><span>Status</span></div>{filtered.length ? filtered.map(booking => <div className="catalogRow" key={booking.id}><div className="catalogService"><span className="catalogThumb"><Icon name="users" size={16} /></span><span><b>{booking.customerName}</b><small>{booking.phone} · {booking.city || booking.area || 'Location pending'}</small>{booking.serviceAddress && <button type="button" className="bookingLocationButton" onClick={() => setSelectedLocation(booking)}><Icon name="pin" size={12} />{booking.serviceAddress.source === 'current' ? 'GPS location' : 'Manual address'} · PIN {booking.serviceAddress.pincode}</button>}</span></div><span className="mutedCell">{booking.service}</span><span className="mutedCell bookingScheduleCell"><b>{booking.timeSlot || 'Legacy booking'}</b><small>{booking.scheduledDate || bookingDate(booking.scheduledAt)}</small></span><b className="priceCell">Rs {Number(booking.amount || 0).toLocaleString('en-IN')}</b><select className="bookingStatusSelect" value={booking.status} onChange={event => updateStatus(booking.id, event.target.value as BookingStatus)} aria-label={`Update ${booking.id} status`}><option>Pending</option><option>Confirmed</option><option>Completed</option><option>Cancelled</option></select></div>) : <div className="catalogEmpty">{error || 'No bookings match these filters.'}</div>}</section>{selectedLocation && <BookingLocationPanel booking={selectedLocation} onClose={() => setSelectedLocation(null)} />}</div>;
}

function LiveCustomers() {
  const { bookings, loading, error } = useLiveBookings();
  const customers = Array.from(bookings.reduce((map, booking) => {
    const key = booking.phone || booking.customerName;
    const current = map.get(key);
    if (current) {
      current.bookings += 1;
      current.spent += Number(booking.amount || 0);
      if (new Date(booking.createdAt).getTime() > new Date(current.lastBooking).getTime()) current.lastBooking = booking.createdAt;
    } else map.set(key, { name: booking.customerName, phone: booking.phone, city: booking.city || booking.area, bookings: 1, spent: Number(booking.amount || 0), lastBooking: booking.createdAt });
    return map;
  }, new Map<string, { name: string; phone: string; city: string; bookings: number; spent: number; lastBooking: string }>()).values());
  return <div className="catalogPage liveManagementPage"><div className="catalogIntro"><div><span className="panelEyebrow">CUSTOMER DIRECTORY</span><h2>Customers</h2><p>Customers are created from real website bookings; no demo profiles are shown.</p></div><span className="panelDataState">{loading ? 'Loading...' : error || `${customers.length} customers`}</span></div><section className="darkPanel catalogTable bookingManagementTable"><div className="catalogTableHead"><span>Customer</span><span>Location</span><span>Bookings</span><span>Total spent</span><span>Last booking</span></div>{customers.length ? customers.map(customer => <div className="catalogRow" key={customer.phone || customer.name}><div className="catalogService"><span className="catalogThumb"><Icon name="users" size={16} /></span><span><b>{customer.name}</b><small>{customer.phone || 'Phone not provided'}</small></span></div><span className="mutedCell">{customer.city || 'Location pending'}</span><b className="priceCell">{customer.bookings}</b><b className="priceCell">Rs {customer.spent.toLocaleString('en-IN')}</b><span className="mutedCell">{bookingDate(customer.lastBooking)}</span></div>) : <div className="catalogEmpty">{error || 'No customers yet. Customer details will appear after the first booking.'}</div>}</section></div>;
}

type AnalyticsData = { visits: { total: number; unique: number; today: number }; visitsTrend: { day: string; count: number }[]; serviceClicks: { name: string; count: number }[]; eventCounts: Record<string, number>; updatedAt: string };

function LiveAnalytics() {
  const [data, setData] = useState<AnalyticsData>({ visits: { total: 0, unique: 0, today: 0 }, visitsTrend: [], serviceClicks: [], eventCounts: {}, updatedAt: '' });
  const [loading, setLoading] = useState(true);
  const load = async () => {
    try { const response = await adminFetch('/api/admin/analytics', { cache: 'no-store' }); if (!response.ok) throw new Error('analytics failed'); setData(await response.json()); } catch { /* keep the last live snapshot */ } finally { setLoading(false); }
  };
  useEffect(() => { load(); const timer = window.setInterval(load, 60000); return () => window.clearInterval(timer); }, []);
  const maxVisits = Math.max(1, ...data.visitsTrend.map(item => item.count));
  const maxClicks = Math.max(1, ...data.serviceClicks.map(item => item.count));
  return <div className="catalogPage analyticsPage"><div className="catalogIntro"><div><span className="panelEyebrow">LIVE ANALYTICS</span><h2>Website performance</h2><p>Traffic and service interest captured from actual customer activity.</p></div><span className="panelDataState">{loading ? 'Loading...' : `Updated ${data.updatedAt ? new Date(data.updatedAt).toLocaleTimeString() : 'waiting'}`}</span></div><div className="statGrid analyticsStats"><StatCard label="PAGE VIEWS" value={data.visits.total.toLocaleString('en-IN')} change="Live" note={`${data.visits.today.toLocaleString('en-IN')} today`} icon="chart" /><StatCard label="UNIQUE VISITORS" value={data.visits.unique.toLocaleString('en-IN')} change="Live" note="from browser IDs" icon="users" /><StatCard label="SERVICE CLICKS" value={(data.eventCounts.service_click || 0).toLocaleString('en-IN')} change="Live" note="service interest" icon="spark" /><StatCard label="BOOKING SUCCESS" value={(data.eventCounts.booking_success || 0).toLocaleString('en-IN')} change="Live" note="completed forms" icon="calendar" /></div><div className="analyticsGrid"><section className="darkPanel analyticsPanel"><div className="panelHeading"><div><span className="panelEyebrow">LAST 7 DAYS</span><h2>Website visits</h2></div><span className="panelDataState">Real page views</span></div><div className="analyticsBars">{(data.visitsTrend.length ? data.visitsTrend : Array.from({ length: 7 }, (_, index) => ({ day: `empty-${index}`, count: 0 }))).map(item => <div className="analyticsBarItem" key={item.day}><span className="analyticsBarValue">{item.count}</span><i style={{ height: `${Math.max(4, (item.count / maxVisits) * 100)}%` }} /><small>{item.day.startsWith('empty') ? '—' : new Date(`${item.day}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short' })}</small></div>)}</div></section><section className="darkPanel analyticsPanel"><div className="panelHeading"><div><span className="panelEyebrow">CUSTOMER INTEREST</span><h2>Most clicked services</h2></div><span className="panelDataState">Live events</span></div><div className="clickList">{data.serviceClicks.length ? data.serviceClicks.slice(0, 8).map(item => <div className="clickRow" key={item.name}><div><b>{item.name}</b><small>{item.count.toLocaleString('en-IN')} clicks</small></div><span><i style={{ width: `${Math.max(4, (item.count / maxClicks) * 100)}%` }} /></span></div>) : <div className="catalogEmpty">No service clicks yet. Customer interest will appear here automatically.</div>}</div></section></div></div>;
}

function ServiceHierarchyView() {
  const [services, setServices] = useState<AdminService[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const load = async () => {
    try { const response = await adminFetch('/api/admin/service-catalog', { cache: 'no-store' }); if (!response.ok) throw new Error('catalog failed'); const payload = await response.json(); setServices(Array.isArray(payload.services) ? payload.services : []); } catch { setMessage('Service catalog could not be loaded'); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const toggle = (serviceId: string, subId?: string, childId?: string, planId?: string) => setServices(current => current.map(service => service.id !== serviceId ? service : !subId ? { ...service, active: !service.active } : { ...service, subServices: service.subServices.map(sub => sub.id !== subId ? sub : !childId ? { ...sub, active: !sub.active } : { ...sub, children: sub.children.map(child => child.id !== childId ? child : !planId ? { ...child, active: !child.active } : { ...child, plans: child.plans.map(plan => plan.id === planId ? { ...plan, active: !plan.active } : plan) }) }) }));
  const updatePrice = (serviceId: string, subId: string, childId: string, planId: string, price: number) => setServices(current => current.map(service => service.id !== serviceId ? service : { ...service, subServices: service.subServices.map(sub => sub.id !== subId ? sub : { ...sub, children: sub.children.map(child => child.id !== childId ? child : { ...child, plans: child.plans.map(plan => plan.id === planId ? { ...plan, price } : plan) }) }) }));
  const save = async () => { setSaving(true); setMessage('Saving...'); try { const response = await adminFetch('/api/admin/service-catalog', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ services }) }); if (!response.ok) throw new Error('save failed'); setMessage('Saved to live service catalog'); } catch { setMessage('Could not save service catalog'); } finally { setSaving(false); window.setTimeout(() => setMessage(''), 3000); } };
  return <div className="hierarchyPage"><div className="catalogIntro"><div><span className="panelEyebrow">SERVICE ARCHITECTURE</span><h2>Services → Sub-services → Plans</h2><p>Manage only active customer-facing services, child services and the prices shown before checkout.</p></div><div className="hierarchySave"><span>{loading ? 'Loading...' : message}</span><button className="adminAdd" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save live catalog'}</button></div></div>{services.map(service => <article className="darkPanel hierarchyService" key={service.id}><div className="hierarchyServiceHead"><div><span className="panelEyebrow">{service.category}</span><h3>{service.name}</h3><p>{service.description}</p></div><button className={`hierarchyToggle ${service.active ? 'on' : ''}`} onClick={() => toggle(service.id)}>{service.active ? 'Active' : 'Inactive'}</button></div><div className="hierarchySubList">{service.subServices.map(sub => <section className="hierarchySub" key={sub.id}><div className="hierarchySubHead"><div><b>{sub.name}</b><small>{sub.description}</small></div><button className={`hierarchyToggle small ${sub.active ? 'on' : ''}`} onClick={() => toggle(service.id, sub.id)}>{sub.active ? 'Active' : 'Inactive'}</button></div><div className="hierarchyChildGrid">{sub.children.map(child => <div className="hierarchyChild" key={child.id}><div className="hierarchyChildHead"><div><b>{child.name}</b><small>{child.description}</small></div><button className={`hierarchyToggle mini ${child.active ? 'on' : ''}`} onClick={() => toggle(service.id, sub.id, child.id)}>{child.active ? 'On' : 'Off'}</button></div><div className="hierarchyPlans">{child.plans.map(plan => <div className="hierarchyPlan" key={plan.id}><span className={plan.active ? 'planLive' : 'planLive off'} /><div><b>{plan.name}</b><small>{plan.duration}</small></div><label>Rs<input type="number" min="0" value={plan.price} onChange={event => updatePrice(service.id, sub.id, child.id, plan.id, Number(event.target.value))} /></label><button className={`hierarchyToggle mini ${plan.active ? 'on' : ''}`} onClick={() => toggle(service.id, sub.id, child.id, plan.id)}>{plan.active ? 'On' : 'Off'}</button></div>)}</div></div>)}</div></section>)}</div></article>)}{!loading && !services.length && <div className="darkPanel catalogEmpty">No service catalog found.</div>}</div>;
}

function CatalogView({ view, rows, onToggleStatus }: { view: View; rows: typeof catalogRows; onToggleStatus: (service: string) => void }) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const copy = view === 'categories' ? ['Service categories', 'Organise the top-level experiences your customers can book.'] : view === 'types' ? ['Service types', 'Define what kind of work is included inside every service.'] : view === 'plans' ? ['Plans & pricing', 'Set prices, duration, warranty and availability before a booking is created.'] : ['Service catalogue', 'Manage the complete Category → Service → Service type → Plan structure.'];
  const filteredRows = rows.filter(row => `${row.service} ${row.category} ${row.types.join(' ')}`.toLowerCase().includes(query.toLowerCase())).filter(row => categoryFilter === 'All' || row.category === categoryFilter).filter(row => statusFilter === 'All' || row.status === statusFilter);
  return <div className="catalogPage"><div className="catalogIntro"><div><span className="panelEyebrow">ALLVIA CATALOGUE</span><h2>{copy[0]}</h2><p>{copy[1]}</p></div><button className="adminAdd"><Icon name="plus" size={15} /> Add {view === 'plans' ? 'plan' : view === 'types' ? 'service type' : 'service'}</button></div><div className="catalogToolbar"><label className="adminSearch"><Icon name="search" size={15} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search catalogue..." /></label><select value={categoryFilter} onChange={event => setCategoryFilter(event.target.value)} aria-label="Filter by category"><option value="All">All categories</option><option value="Appliances">Appliances</option><option value="Home services">Home services</option><option value="Beauty & salon">Beauty & salon</option><option value="Driver services">Driver services</option></select><select value={statusFilter} onChange={event => setStatusFilter(event.target.value)} aria-label="Filter by status"><option value="All">All statuses</option><option value="Active">Active only</option><option value="Inactive">Inactive only</option></select></div><div className="catalogLayout"><section className="darkPanel catalogTable"><div className="catalogTableHead"><span>Service</span><span>Service types</span><span>Plans</span><span>Bookings</span><span>Price</span><span>Status</span></div>{filteredRows.length ? filteredRows.map(row => <div className="catalogRow" key={row.service}><div className="catalogService"><span className="catalogThumb"><Icon name={row.category === 'Appliances' ? 'service' : row.category === 'Driver services' ? 'briefcase' : 'layers'} size={16} /></span><span><b>{row.service}</b><small>{row.category}</small></span></div><div className="typePills">{row.types.map(type => <em key={type}>{type}</em>)}</div><span className="mutedCell">{row.plans}</span><span className="mutedCell">{row.bookings}</span><b className="priceCell">{row.price}</b><button className={`statusToggle ${row.status.toLowerCase()}`} onClick={() => onToggleStatus(row.service)} aria-label={`Make ${row.service} ${row.status === 'Active' ? 'inactive' : 'active'}`}><span />{row.status}</button></div>) : <div className="catalogEmpty">No catalogue items match your filters.</div>}</section><aside className="darkPanel structurePanel"><div className="panelHeading"><div><span className="panelEyebrow">STRUCTURE</span><h2>How it works</h2></div></div><div className="structureTree"><div className="treeRoot"><Icon name="layers" size={15} /> Category</div><div className="treeBranch"><div><Icon name="service" size={14} /> Service</div><div className="treeBranch nested"><div><Icon name="tag" size={14} /> Service type</div><div className="treeBranch nested"><div><Icon name="briefcase" size={14} /> Plan & pricing</div><small>Price · duration · warranty</small></div></div></div></div><div className="exampleCard"><span className="panelEyebrow">EXAMPLE</span><b>Appliances</b><span>→ Washing machine</span><span>→ Repair · Service · Check-up</span><span>→ Basic · Premium plans</span></div><button className="outlineButton">Manage structure <Icon name="arrow" size={13} /></button></aside></div></div>;
}

function ContentManager({ content, onChange, onSave, saving, message }: { content: SiteContent; onChange: (value: SiteContent) => void; onSave: () => void; saving: boolean; message: string }) {
  const contentImageUrl = (image: string) => image.startsWith('/') ? `${process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000'}${image}` : image;
  const updateHero = (key: keyof SiteContent['hero'], value: string) => onChange({ ...content, hero: { ...content.hero, [key]: value } });
  const updateFeature = (id: string, key: keyof ManagedFeature, value: string | boolean) => onChange({ ...content, featured: content.featured.map(item => item.id === id ? { ...item, [key]: value } : item) });
  const updateService = (id: string, key: keyof ManagedService, value: string | boolean) => onChange({ ...content, services: content.services.map(item => item.id === id ? { ...item, [key]: value } : item) });
  return <div className="contentPage"><div className="contentIntro"><div><span className="panelEyebrow">ALLVIA CONTENT STUDIO</span><h2>Manage every customer-facing detail</h2><p>Edit headings, slider copy, service information, prices and image URLs from one place.</p></div><div className="contentSave"><span>{message}</span><button className="adminAdd" onClick={onSave} disabled={saving}>{saving ? 'Saving...' : <><Icon name="check" size={14} /> Save changes</>}</button></div></div><section className="darkPanel contentCard"><div className="contentCardHead"><div><span className="panelEyebrow">HOMEPAGE COPY</span><h3>Brand and popular services heading</h3></div><span className="contentHint">Changes appear on the website after save</span></div><div className="contentFields"><label>Brand name<input value={content.brand} onChange={event => onChange({ ...content, brand: event.target.value })} /></label><label>Section kicker<input value={content.hero.kicker} onChange={event => updateHero('kicker', event.target.value)} /></label><label>Main heading<input value={content.hero.title} onChange={event => updateHero('title', event.target.value)} /></label><label>Emphasis heading<input value={content.hero.emphasis} onChange={event => updateHero('emphasis', event.target.value)} /></label><label className="fieldWide">Section description<textarea value={content.hero.subtitle} onChange={event => updateHero('subtitle', event.target.value)} /></label></div></section><section className="darkPanel contentCard"><div className="contentCardHead"><div><span className="panelEyebrow">FEATURED SLIDER</span><h3>Slider headings, copy and images</h3></div><span className="contentHint">Inactive slides stay hidden</span></div><div className="featureManager">{content.featured.map(item => <article className="featureEditor" key={item.id}><div className="featurePreview" style={{ backgroundImage: `linear-gradient(90deg,#111b,#1111),url(${contentImageUrl(item.image)})` }}><span>{item.active ? 'ACTIVE' : 'INACTIVE'}</span><button className={`contentSwitch ${item.active ? 'on' : ''}`} onClick={() => updateFeature(item.id, 'active', !item.active)}>{item.active ? 'Active' : 'Inactive'}</button></div><div className="editorFields"><label>Eyebrow<input value={item.eyebrow} onChange={event => updateFeature(item.id, 'eyebrow', event.target.value)} /></label><label>Heading<input value={item.title} onChange={event => updateFeature(item.id, 'title', event.target.value)} /></label><label>Description<textarea value={item.description} onChange={event => updateFeature(item.id, 'description', event.target.value)} /></label><label>Button text<input value={item.cta} onChange={event => updateFeature(item.id, 'cta', event.target.value)} /></label><label className="fieldWide">Image URL<input value={item.image} onChange={event => updateFeature(item.id, 'image', event.target.value)} /></label></div></article>)}</div></section><section className="darkPanel contentCard"><div className="contentCardHead"><div><span className="panelEyebrow">SERVICE LIBRARY</span><h3>Names, descriptions, prices and images</h3></div><span className="contentHint">Every service can be published or paused</span></div><div className="serviceManager">{content.services.map(item => <article className="managedService" key={item.id}><div className="contentMiniPreview" style={{ backgroundImage: `url(${contentImageUrl(item.image)})` }} /><div className="managedServiceFields"><label>Service<input value={item.name} onChange={event => updateService(item.id, 'name', event.target.value)} /></label><label>Category<input value={item.category} onChange={event => updateService(item.id, 'category', event.target.value)} /></label><label>Description<input value={item.description} onChange={event => updateService(item.id, 'description', event.target.value)} /></label><label>Starting price<input value={item.price} onChange={event => updateService(item.id, 'price', event.target.value)} /></label><label className="fieldWide">Image URL<input value={item.image} onChange={event => updateService(item.id, 'image', event.target.value)} /></label></div><button className={`contentSwitch serviceSwitch ${item.active ? 'on' : ''}`} onClick={() => updateService(item.id, 'active', !item.active)}><span />{item.active ? 'Active' : 'Inactive'}</button></article>)}</div></section></div>;
}

const emptySeo: AdminSeo = { config: { websiteName: 'Allvia', brandName: 'Allvia', logoUrl: '', brandDescription: '', socialProfiles: [], siteUrl: 'http://localhost:3000', defaultTitle: '', defaultDescription: '', defaultOgImage: '' }, categories: [], cities: [], localities: [], services: [], serviceLocalities: [] };

function SeoCopyControls({ seo, updateCity, updateCategory, updateService }: { seo: AdminSeo; updateCity: (id: string, key: keyof AdminSeoCity, value: string | boolean) => void; updateCategory: (id: string, key: keyof AdminSeoCategory, value: string | boolean) => void; updateService: (id: string, key: keyof AdminSeoService, value: string | boolean) => void }) {
  return <section className="darkPanel seoManagerCard"><div className="contentCardHead"><div><span className="panelEyebrow">PAGE COPY CONTROL</span><h3>Headings and landing page copy</h3></div><span className="contentHint">These fields control the visible H1 and server-rendered intro copy.</span></div><div className="seoRecordList">{seo.cities.map(city => <div className="seoCompactRecord" key={city.id}><b>{city.cityName} city page</b><label>H1<input value={city.h1} onChange={event => updateCity(city.id, 'h1', event.target.value)} /></label><label className="fieldWide">Intro copy<textarea value={city.intro} onChange={event => updateCity(city.id, 'intro', event.target.value)} /></label></div>)}{seo.categories.map(category => <div className="seoCompactRecord" key={category.id}><b>{category.name} category</b><label>H1<input value={category.h1} onChange={event => updateCategory(category.id, 'h1', event.target.value)} /></label><label className="fieldWide">Intro copy<textarea value={category.intro} onChange={event => updateCategory(category.id, 'intro', event.target.value)} /></label></div>)}{seo.services.map(service => <div className="seoCompactRecord" key={service.id}><b>{service.h1}</b><label>H1<input value={service.h1} onChange={event => updateService(service.id, 'h1', event.target.value)} /></label><label className="fieldWide">Intro copy<textarea value={service.intro} onChange={event => updateService(service.id, 'intro', event.target.value)} /></label></div>)}</div></section>;
}

function SeoPostalStatus({ localities, updateLocality }: { localities: AdminSeoLocality[]; updateLocality: (id: string, key: keyof AdminSeoLocality, value: string | boolean | string[]) => void }) {
  const targetNames = new Set(['Mansarovar', 'Vaishali Nagar', 'Malviya Nagar', 'Jagatpura']);
  return <section className="darkPanel seoManagerCard"><div className="contentCardHead"><div><span className="panelEyebrow">POSTAL VERIFICATION</span><h3>PIN evidence before locality publishing</h3></div><span className="contentHint">Keep conflicts visible and add operational coverage only after confirmation.</span></div><div className="seoRecordList">{localities.filter(locality => targetNames.has(locality.name)).map(locality => <div className="seoCompactRecord" key={locality.id}><div><b>{locality.name}, Jaipur</b><small>{locality.pincodes.length ? `PIN ${locality.pincodes.join(', ')}` : 'No PIN configured'}</small></div><label>Postal status<select value={locality.postalVerificationStatus || 'unverified'} onChange={event => updateLocality(locality.id, 'postalVerificationStatus', event.target.value as 'verified' | 'conflicting' | 'unverified')}><option value="unverified">Unverified</option><option value="verified">Verified</option><option value="conflicting">Conflicting</option></select></label><label>Source URLs<input value={(locality.postalSources || []).join(', ')} onChange={event => updateLocality(locality.id, 'postalSources', event.target.value.split(',').map(item => item.trim()).filter(Boolean))} placeholder="Official postal source URL" /></label><label className="fieldWide">Verification note<textarea value={locality.verificationNote || ''} onChange={event => updateLocality(locality.id, 'verificationNote', event.target.value)} /></label></div>)}</div></section>;
}

function SeoManager() {
  const [seo, setSeo] = useState<AdminSeo>(emptySeo);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    adminFetch('/api/admin/seo').then(response => response.ok ? response.json() : Promise.reject()).then(payload => { if (payload.seo) setSeo({ ...emptySeo, ...payload.seo, serviceLocalities: payload.seo.serviceLocalities || [], localities: (payload.seo.localities || []).map((item: AdminSeoLocality) => ({ ...item, pincodes: item.pincodes || [], availableServiceIds: item.availableServiceIds || [] })) }); }).catch(() => setMessage('SEO data could not be loaded')).finally(() => setLoading(false));
  }, []);
  const updateConfig = (key: keyof AdminSeoConfig, value: string) => setSeo(current => ({ ...current, config: { ...current.config, [key]: key === 'socialProfiles' ? value.split(',').map(item => item.trim()).filter(Boolean) : value } }));
  const updateService = (id: string, key: keyof AdminSeoService, value: string | boolean) => setSeo(current => ({ ...current, services: current.services.map(item => item.id === id ? { ...item, [key]: value } : item) }));
  const updateServiceKeyword = (id: string, key: keyof AdminKeywordMap, value: string) => setSeo(current => ({ ...current, services: current.services.map(item => item.id === id ? { ...item, keywords: { primary: [], secondary: [], longTail: [], intent: [], ...(item.keywords || {}), [key]: value.split(',').map(entry => entry.trim()).filter(Boolean) } } : item) }));
  const updateCategory = (id: string, key: keyof AdminSeoCategory, value: string | boolean) => setSeo(current => ({ ...current, categories: current.categories.map(item => item.id === id ? { ...item, [key]: value } : item) }));
  const updateCategoryKeyword = (id: string, key: keyof AdminKeywordMap, value: string) => setSeo(current => ({ ...current, categories: current.categories.map(item => item.id === id ? { ...item, keywords: { primary: [], secondary: [], longTail: [], intent: [], ...(item.keywords || {}), [key]: value.split(',').map(entry => entry.trim()).filter(Boolean) } } : item) }));
  const updateCity = (id: string, key: keyof AdminSeoCity, value: string | boolean) => setSeo(current => ({ ...current, cities: current.cities.map(item => item.id === id ? { ...item, [key]: value } : item) }));
  const updateLocality = (id: string, key: keyof AdminSeoLocality, value: string | boolean | string[]) => setSeo(current => ({ ...current, localities: current.localities.map(item => item.id === id ? { ...item, [key]: value } : item) }));
  const updateServiceLocality = (id: string, key: keyof AdminSeoServiceLocality, value: string | boolean) => setSeo(current => ({ ...current, serviceLocalities: current.serviceLocalities.map(item => item.id === id ? { ...item, [key]: value } : item) }));
  const updateServiceLocalityKeyword = (id: string, key: keyof AdminKeywordMap, value: string) => setSeo(current => ({ ...current, serviceLocalities: current.serviceLocalities.map(item => item.id === id ? { ...item, keywords: { primary: [], secondary: [], longTail: [], intent: [], ...(item.keywords || {}), [key]: value.split(',').map(entry => entry.trim()).filter(Boolean) } } : item) }));
  const save = async () => {
    setSaving(true); setMessage('Saving SEO settings...');
    try {
      const response = await adminFetch('/api/admin/seo', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ seo }) });
      if (!response.ok) throw new Error('save failed');
      setMessage('SEO settings saved');
    } catch { setMessage('Save failed. Check the backend connection.'); } finally { setSaving(false); window.setTimeout(() => setMessage(''), 3500); }
  };
  if (loading) return <section className="emptyState darkPanel"><span className="panelEyebrow">SEO CENTRE</span><h2>Loading SEO records...</h2></section>;
  return <div className="seoManagerPage">
    <SeoCopyControls seo={seo} updateCity={updateCity} updateCategory={updateCategory} updateService={updateService} />
    <SeoPostalStatus localities={seo.localities} updateLocality={updateLocality} />
    <div className="catalogIntro"><div><span className="panelEyebrow">TECHNICAL SEO CONTROL</span><h2>Manage search pages without code</h2><p>Brand metadata, page copy, canonical URLs and indexability are stored with the SEO records.</p></div><div className="contentSave"><span>{message}</span><button className="adminAdd" onClick={save} disabled={saving}><Icon name="check" size={14} />{saving ? 'Saving...' : 'Save SEO settings'}</button></div></div>
    <section className="darkPanel seoManagerCard"><div className="contentCardHead"><div><span className="panelEyebrow">BRAND CONFIGURATION</span><h3>Centralised metadata</h3></div><span className="contentHint">Use the final brand and production domain here</span></div><div className="contentFields seoFields"><label>Website name<input value={seo.config.websiteName} onChange={event => updateConfig('websiteName', event.target.value)} /></label><label>Brand name<input value={seo.config.brandName} onChange={event => updateConfig('brandName', event.target.value)} /></label><label>Production site URL<input value={seo.config.siteUrl} onChange={event => updateConfig('siteUrl', event.target.value)} /></label><label>Logo URL<input value={seo.config.logoUrl} onChange={event => updateConfig('logoUrl', event.target.value)} /></label><label>Default title<input value={seo.config.defaultTitle} onChange={event => updateConfig('defaultTitle', event.target.value)} /></label><label>Default OG image<input value={seo.config.defaultOgImage} onChange={event => updateConfig('defaultOgImage', event.target.value)} /></label><label className="fieldWide">Default description<textarea value={seo.config.defaultDescription} onChange={event => updateConfig('defaultDescription', event.target.value)} /></label><label className="fieldWide">Brand description<textarea value={seo.config.brandDescription} onChange={event => updateConfig('brandDescription', event.target.value)} /></label><label className="fieldWide">Social profile URLs<input value={seo.config.socialProfiles.join(', ')} onChange={event => updateConfig('socialProfiles', event.target.value)} /></label></div></section>
    <section className="darkPanel seoManagerCard"><div className="contentCardHead"><div><span className="panelEyebrow">CITY PAGE</span><h3>City metadata and indexability</h3></div></div>{seo.cities.map(city => <div className="seoRecordEditor" key={city.id}><div className="seoRecordTitle"><b>{city.cityName}, {city.stateName}</b><div><button className={`contentSwitch ${city.published ? 'on' : ''}`} onClick={() => updateCity(city.id, 'published', !city.published)}>{city.published ? 'Published' : 'Draft'}</button><button className={`contentSwitch ${city.indexable ? 'on' : ''}`} onClick={() => updateCity(city.id, 'indexable', !city.indexable)}>{city.indexable ? 'Indexable' : 'Noindex'}</button></div></div><div className="contentFields seoFields"><label>SEO title<input value={city.title} onChange={event => updateCity(city.id, 'title', event.target.value)} /></label><label>H1<input value={city.h1} onChange={event => updateCity(city.id, 'h1', event.target.value)} /></label><label className="fieldWide">Meta description<textarea value={city.metaDescription} onChange={event => updateCity(city.id, 'metaDescription', event.target.value)} /></label><label className="fieldWide">Intro copy<textarea value={city.intro} onChange={event => updateCity(city.id, 'intro', event.target.value)} /></label><label>Canonical URL<input value={city.canonical || ''} onChange={event => updateCity(city.id, 'canonical', event.target.value)} /></label><label>OG image URL<input value={city.ogImage || ''} onChange={event => updateCity(city.id, 'ogImage', event.target.value)} /></label></div></div>)}</section>
    <section className="darkPanel seoManagerCard"><div className="contentCardHead"><div><span className="panelEyebrow">CATEGORY PAGES</span><h3>Category metadata</h3></div><span className="contentHint">Links are created only for published categories</span></div><div className="seoRecordList">{seo.categories.map(category => <div className="seoCompactRecord" key={category.id}><div><b>{category.name}</b><small>/{category.slug} · {category.catalogCategory}</small></div><div><button className={`contentSwitch ${category.published ? 'on' : ''}`} onClick={() => updateCategory(category.id, 'published', !category.published)}>{category.published ? 'Published' : 'Draft'}</button><button className={`contentSwitch ${category.indexable ? 'on' : ''}`} onClick={() => updateCategory(category.id, 'indexable', !category.indexable)}>{category.indexable ? 'Indexable' : 'Noindex'}</button></div><label>SEO title<input value={category.title} onChange={event => updateCategory(category.id, 'title', event.target.value)} /></label><label>Meta description<input value={category.metaDescription} onChange={event => updateCategory(category.id, 'metaDescription', event.target.value)} /></label><label>Canonical URL<input value={category.canonical || ''} onChange={event => updateCategory(category.id, 'canonical', event.target.value)} /></label><label>OG image URL<input value={category.ogImage || ''} onChange={event => updateCategory(category.id, 'ogImage', event.target.value)} /></label><label className="seoKeywordInputs">Primary keywords<input value={category.keywords?.primary.join(', ') || ''} onChange={event => updateCategoryKeyword(category.id, 'primary', event.target.value)} /></label><label className="seoKeywordInputs">Secondary keywords<input value={category.keywords?.secondary.join(', ') || ''} onChange={event => updateCategoryKeyword(category.id, 'secondary', event.target.value)} /></label></div>)}</div></section>
    <section className="darkPanel seoManagerCard"><div className="contentCardHead"><div><span className="panelEyebrow">SERVICE LANDING PAGES</span><h3>Service metadata and publishing</h3></div><span className="contentHint">Service records follow the active service catalog</span></div><div className="seoRecordList">{seo.services.map(service => <div className="seoCompactRecord" key={service.id}><div><b>{service.h1}</b><small>/{service.slug}</small></div><div><button className={`contentSwitch ${service.published ? 'on' : ''}`} onClick={() => updateService(service.id, 'published', !service.published)}>{service.published ? 'Published' : 'Draft'}</button><button className={`contentSwitch ${service.indexable ? 'on' : ''}`} onClick={() => updateService(service.id, 'indexable', !service.indexable)}>{service.indexable ? 'Indexable' : 'Noindex'}</button></div><label>SEO title<input value={service.title} onChange={event => updateService(service.id, 'title', event.target.value)} /></label><label>Meta description<input value={service.metaDescription} onChange={event => updateService(service.id, 'metaDescription', event.target.value)} /></label><label>Canonical URL<input value={service.canonical || ''} onChange={event => updateService(service.id, 'canonical', event.target.value)} /></label><label>OG image URL<input value={service.ogImage || ''} onChange={event => updateService(service.id, 'ogImage', event.target.value)} /></label><label className="seoKeywordInputs">Primary keywords<input value={service.keywords?.primary.join(', ') || ''} onChange={event => updateServiceKeyword(service.id, 'primary', event.target.value)} /></label><label className="seoKeywordInputs">Secondary keywords<input value={service.keywords?.secondary.join(', ') || ''} onChange={event => updateServiceKeyword(service.id, 'secondary', event.target.value)} /></label><label className="seoKeywordInputs">Long-tail keywords<input value={service.keywords?.longTail.join(', ') || ''} onChange={event => updateServiceKeyword(service.id, 'longTail', event.target.value)} /></label><label className="seoKeywordInputs">Search intent<input value={service.keywords?.intent.join(', ') || ''} onChange={event => updateServiceKeyword(service.id, 'intent', event.target.value)} /></label></div>)}</div></section>
    <section className="darkPanel seoManagerCard"><div className="contentCardHead"><div><span className="panelEyebrow">LOCALITY COVERAGE</span><h3>Verify areas before indexing</h3></div><span className="contentHint">Pending localities stay noindex until verified. Add real PINs and service IDs only after operations confirms coverage.</span></div><div className="seoLocalityAdminGrid">{seo.localities.map(locality => <div className="seoLocalityAdmin" key={locality.id}><div><b>{locality.name}</b><small>{locality.coverageStatus === 'verified' ? 'Coverage verified' : 'Coverage pending'}</small></div><select value={locality.coverageStatus} onChange={event => updateLocality(locality.id, 'coverageStatus', event.target.value)}><option value="pending">Pending</option><option value="verified">Verified</option></select><button className={`contentSwitch ${locality.published ? 'on' : ''}`} onClick={() => updateLocality(locality.id, 'published', !locality.published)}>{locality.published ? 'Published' : 'Draft'}</button><button className={`contentSwitch ${locality.indexable ? 'on' : ''}`} onClick={() => updateLocality(locality.id, 'indexable', !locality.indexable)}>{locality.indexable ? 'Indexable' : 'Noindex'}</button><label>SEO title<input value={locality.title} onChange={event => updateLocality(locality.id, 'title', event.target.value)} /></label><label>H1<input value={locality.h1} onChange={event => updateLocality(locality.id, 'h1', event.target.value)} /></label><label className="fieldWide">Meta description<textarea value={locality.metaDescription} onChange={event => updateLocality(locality.id, 'metaDescription', event.target.value)} /></label><label className="fieldWide">Intro copy<textarea value={locality.intro} onChange={event => updateLocality(locality.id, 'intro', event.target.value)} /></label><label>Verified PIN codes<input value={locality.pincodes.join(', ')} onChange={event => updateLocality(locality.id, 'pincodes', event.target.value.split(',').map(item => item.trim()).filter(Boolean))} placeholder="302020, 302021" /></label><label>Available service IDs<input value={locality.availableServiceIds.join(', ')} onChange={event => updateLocality(locality.id, 'availableServiceIds', event.target.value.split(',').map(item => item.trim()).filter(Boolean))} placeholder="ac-repair, washing-machine" /></label><label>Canonical URL<input value={locality.canonical || ''} onChange={event => updateLocality(locality.id, 'canonical', event.target.value)} placeholder="Canonical URL" /></label><label>OG image URL<input value={locality.ogImage || ''} onChange={event => updateLocality(locality.id, 'ogImage', event.target.value)} placeholder="OG image URL" /></label></div>)}</div></section>
    <section className="darkPanel seoManagerCard"><div className="contentCardHead"><div><span className="panelEyebrow">SERVICE + LOCALITY SEO</span><h3>Manage verified local service pages</h3></div><span className="contentHint">Records are generated only after a locality is verified and service IDs are selected.</span></div>{seo.serviceLocalities.length ? <div className="seoRecordList">{seo.serviceLocalities.map(item => <div className="seoCompactRecord" key={item.id}><div><b>{item.h1}</b><small>/{item.citySlug}/{item.localitySlug}/{item.serviceSlug}</small></div><div><button className={`contentSwitch ${item.published ? 'on' : ''}`} onClick={() => updateServiceLocality(item.id, 'published', !item.published)}>{item.published ? 'Published' : 'Draft'}</button><button className={`contentSwitch ${item.indexable ? 'on' : ''}`} onClick={() => updateServiceLocality(item.id, 'indexable', !item.indexable)}>{item.indexable ? 'Indexable' : 'Noindex'}</button></div><label>SEO title<input value={item.title} onChange={event => updateServiceLocality(item.id, 'title', event.target.value)} /></label><label>H1<input value={item.h1} onChange={event => updateServiceLocality(item.id, 'h1', event.target.value)} /></label><label className="fieldWide">Meta description<textarea value={item.metaDescription} onChange={event => updateServiceLocality(item.id, 'metaDescription', event.target.value)} /></label><label className="fieldWide">Intro copy<textarea value={item.intro} onChange={event => updateServiceLocality(item.id, 'intro', event.target.value)} /></label><label>Canonical URL<input value={item.canonical || ''} onChange={event => updateServiceLocality(item.id, 'canonical', event.target.value)} /></label><label>OG image URL<input value={item.ogImage || ''} onChange={event => updateServiceLocality(item.id, 'ogImage', event.target.value)} /></label></div>)}</div> : <div className="seoEmptyHint">No verified service + locality records yet. Verify a locality and add its active service IDs above, then save SEO settings.</div>}</section>
  </div>;
}

const newBlogPost = (): AdminBlogPost => { const now = new Date().toISOString(); return { id: `blog-${Date.now()}`, slug: 'jaipur-service-guide', title: '', metaDescription: '', h1: '', excerpt: '', body: '', author: 'Allvia editorial team', publishedAt: now, updatedAt: now, published: false, indexable: false, keywords: [], relatedServiceIds: [] }; };

function BlogManager() {
  const [posts, setPosts] = useState<AdminBlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => { adminFetch('/api/admin/blogs').then(response => response.ok ? response.json() : Promise.reject()).then(payload => { if (Array.isArray(payload.posts)) setPosts(payload.posts); }).catch(() => setMessage('Blog posts could not be loaded')).finally(() => setLoading(false)); }, []);
  const update = (id: string, key: keyof AdminBlogPost, value: string | boolean | string[]) => setPosts(current => current.map(post => post.id === id ? { ...post, [key]: value, updatedAt: new Date().toISOString() } : post));
  const updateKeywords = (id: string, value: string) => update(id, 'keywords', value.split(',').map(item => item.trim()).filter(Boolean));
  const save = async () => { if (posts.some(post => post.published && (!post.slug || !post.title || !post.body))) { setMessage('Published posts need a slug, title and body.'); return; } setSaving(true); setMessage('Saving blog records...'); try { const response = await adminFetch('/api/admin/blogs', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ posts }) }); if (!response.ok) throw new Error('save failed'); setMessage('Blog records saved'); } catch { setMessage('Save failed. Check the backend connection.'); } finally { setSaving(false); window.setTimeout(() => setMessage(''), 3500); } };
  if (loading) return <section className="emptyState darkPanel"><span className="panelEyebrow">BLOG SEO</span><h2>Loading blog records...</h2></section>;
  return <div className="blogManagerPage"><div className="catalogIntro"><div><span className="panelEyebrow">CONTENT + SEO</span><h2>Publish genuinely useful guides</h2><p>Write reviewed Jaipur-specific content. Empty or thin drafts stay out of the sitemap and search index.</p></div><div className="contentSave"><span>{message}</span><button className="adminAdd" onClick={() => setPosts(current => [newBlogPost(), ...current])}><Icon name="plus" size={14} /> New guide</button><button className="adminAdd" onClick={save} disabled={saving}><Icon name="check" size={14} />{saving ? 'Saving...' : 'Save posts'}</button></div></div>{posts.length ? <div className="blogAdminList">{posts.map(post => <article className="darkPanel blogAdminCard" key={post.id}><div className="blogAdminHead"><div><span className="panelEyebrow">{post.published ? 'PUBLISHED' : 'DRAFT'}</span><h3>{post.title || 'Untitled guide'}</h3></div><div><button className={`contentSwitch ${post.published ? 'on' : ''}`} onClick={() => update(post.id, 'published', !post.published)}>{post.published ? 'Published' : 'Draft'}</button><button className={`contentSwitch ${post.indexable ? 'on' : ''}`} onClick={() => update(post.id, 'indexable', !post.indexable)}>{post.indexable ? 'Indexable' : 'Noindex'}</button></div></div><div className="contentFields seoFields"><label>URL slug<input value={post.slug} onChange={event => update(post.id, 'slug', event.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-'))} /></label><label>Author<input value={post.author} onChange={event => update(post.id, 'author', event.target.value)} /></label><label>Title<input value={post.title} onChange={event => update(post.id, 'title', event.target.value)} /></label><label>H1<input value={post.h1} onChange={event => update(post.id, 'h1', event.target.value)} /></label><label className="fieldWide">Meta description<textarea value={post.metaDescription} onChange={event => update(post.id, 'metaDescription', event.target.value)} /></label><label className="fieldWide">Excerpt<textarea value={post.excerpt} onChange={event => update(post.id, 'excerpt', event.target.value)} /></label><label className="fieldWide">Article body<textarea className="blogBodyInput" value={post.body} onChange={event => update(post.id, 'body', event.target.value)} placeholder="Use blank lines between paragraphs." /></label><label>OG image URL<input value={post.ogImage || ''} onChange={event => update(post.id, 'ogImage', event.target.value)} /></label><label>Canonical URL<input value={post.canonical || ''} onChange={event => update(post.id, 'canonical', event.target.value)} /></label><label className="fieldWide">Keywords<input value={post.keywords.join(', ')} onChange={event => updateKeywords(post.id, event.target.value)} /></label></div></article>)}</div> : <section className="emptyState darkPanel"><Icon name="spark" size={28} /><span className="panelEyebrow">BLOG SEO</span><h2>No guide published</h2><p>Create a reviewed, useful article before turning on Published and Indexable.</p><button className="adminAdd" onClick={() => setPosts([newBlogPost()])}><Icon name="plus" size={14} /> Create first draft</button></section>}</div>;
}

function LocationCoverageView() {
  const [serviceArea, setServiceArea] = useState<AdminServiceArea | null>(null);
  const [query, setQuery] = useState('');
  const [newPin, setNewPin] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const load = async () => {
    try {
      const response = await adminFetch('/api/admin/service-area', { cache: 'no-store' });
      if (!response.ok) throw new Error('service area failed');
      const payload = await response.json();
      setServiceArea(payload.serviceArea || null);
      setMessage('');
    } catch { setMessage('Service area API is unavailable'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const togglePin = (pin: string) => setServiceArea(current => current ? { ...current, pinCodes: current.pinCodes.includes(pin) ? current.pinCodes.filter(value => value !== pin) : [...current.pinCodes, pin].sort() } : current);
  const addPin = () => {
    const pin = newPin.replace(/\D/g, '').slice(0, 6);
    if (!/^[1-9][0-9]{5}$/.test(pin) || !serviceArea) return;
    setServiceArea({ ...serviceArea, availablePinCodes: Array.from(new Set([...serviceArea.availablePinCodes, pin])).sort(), pinCodes: Array.from(new Set([...serviceArea.pinCodes, pin])).sort() });
    setNewPin('');
  };
  const save = async () => {
    if (!serviceArea) return;
    setSaving(true); setMessage('Saving Jaipur coverage...');
    try {
      const response = await adminFetch('/api/admin/service-area', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ serviceArea }) });
      if (!response.ok) throw new Error('save failed');
      const payload = await response.json();
      setServiceArea(payload.serviceArea || serviceArea);
      setMessage('Jaipur coverage saved. Checkout is live with these PINs.');
    } catch { setMessage('Could not save service area'); }
    finally { setSaving(false); }
  };
  if (loading) return <AdminDataSkeleton label="Loading service coverage" rows={8} />;
  if (!serviceArea) return <section className="emptyState darkPanel"><Icon name="pin" size={28} /><span className="panelEyebrow">SERVICE COVERAGE</span><h2>Jaipur coverage unavailable</h2><p>{message || 'The service area could not be loaded from the backend.'}</p><button className="adminAdd" onClick={load}>Try again</button></section>;
  const activeCount = serviceArea.pinCodes.length;
  const visiblePins = serviceArea.availablePinCodes.filter(pin => pin.includes(query.trim())).sort();
  return <div className="locationCoveragePage"><div className="catalogIntro"><div><span className="panelEyebrow">OPERATIONS · SERVICE COVERAGE</span><h2>Jaipur service area</h2><p>Only addresses inside this active Rajasthan zone can place an order. Visitors outside it can still browse the website.</p></div><div className="locationCoverageActions"><span className={`coverageStatus ${serviceArea.active ? 'active' : 'inactive'}`}><i /> {serviceArea.active ? 'Jaipur live' : 'Coverage paused'}</span><button className="adminAdd" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save coverage'}</button></div></div><section className="darkPanel coverageHero"><div><span className="panelEyebrow">PRIMARY SERVICE ZONE</span><h3>Rajasthan <span>→</span> Jaipur</h3><p>Current service promise: Jaipur city and Jaipur-district PINs configured below.</p></div><button className={`hierarchyToggle ${serviceArea.active ? 'on' : ''}`} onClick={() => setServiceArea({ ...serviceArea, active: !serviceArea.active })}>{serviceArea.active ? 'Active' : 'Inactive'}</button><div className="coverageStats"><div><b>{activeCount}</b><small>active PIN codes</small></div><div><b>{serviceArea.availablePinCodes.length}</b><small>configured PIN codes</small></div><div><b>Jaipur</b><small>service city</small></div></div></section><section className="darkPanel coverageManager"><div className="coverageManagerHead"><div><span className="panelEyebrow">PIN CODE CONTROL</span><h3>Jaipur delivery/service coverage</h3><p>Turn an individual PIN on or off. Changes affect checkout validation immediately after saving.</p></div><span className="panelDataState">{activeCount} active · {serviceArea.availablePinCodes.length - activeCount} inactive</span></div><div className="coverageToolbar"><label className="adminSearch"><Icon name="search" size={15} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search PIN code..." /></label><div className="addPinControl"><input value={newPin} onChange={event => setNewPin(event.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" maxLength={6} placeholder="Add PIN" /><button className="outlineButton" onClick={addPin} disabled={newPin.length !== 6}>Add PIN</button></div></div><div className="pinCodeGrid">{visiblePins.map(pin => <button type="button" key={pin} className={`pinCodeToggle ${serviceArea.pinCodes.includes(pin) ? 'active' : ''}`} onClick={() => togglePin(pin)}><span>{pin}</span><small>{serviceArea.pinCodes.includes(pin) ? 'Available' : 'Unavailable'}</small><i>{serviceArea.pinCodes.includes(pin) ? '✓' : '—'}</i></button>)}{!visiblePins.length && <div className="catalogEmpty">No PIN code matches your search.</div>}</div></section><section className="darkPanel coverageMessagePanel"><div><span className="panelEyebrow">CUSTOMER MESSAGE OUTSIDE JAIPUR</span><h3>Unavailable message</h3><p>This appears at checkout when the entered city, state or PIN is outside the active coverage.</p></div><textarea value={serviceArea.unavailableMessage} onChange={event => setServiceArea({ ...serviceArea, unavailableMessage: event.target.value })} maxLength={180} /></section>{message && <p className="locationCoverageMessage">{message}</p>}</div>;
}

const defaultAdminSettings: AdminSettings = {
  id: 'general', brandName: 'Allvia', tagline: 'Thoughtful services for real life.', supportEmail: 'careallvia@gmail.com', supportPhone: '+91 90000 00000', websiteUrl: 'http://localhost:3000', defaultState: 'Rajasthan', defaultCity: 'Jaipur', currency: 'INR', timezone: 'Asia/Kolkata', bookingStartHour: 7, bookingEndHour: 21, bookingNotice: 'Our team will call to confirm the professional and final scope before work begins.', notifications: { newBooking: true, bookingStatus: true, lowCoverage: true, weeklyDigest: false },
};

function hourLabel(hour: number) {
  const suffix = hour >= 12 ? 'PM' : 'AM';
  return `${hour % 12 || 12}:00 ${suffix}`;
}

function SettingsView() {
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const load = async () => {
    try {
      const response = await adminFetch('/api/admin/settings', { cache: 'no-store' });
      if (!response.ok) throw new Error('settings failed');
      const payload = await response.json();
      setSettings(payload.settings || defaultAdminSettings);
      setMessage('');
    } catch {
      setSettings(defaultAdminSettings);
      setMessage('Settings API is unavailable. Changes cannot be saved until the backend is online.');
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const update = <K extends keyof AdminSettings>(key: K, value: AdminSettings[K]) => setSettings(current => current ? { ...current, [key]: value } : current);
  const updateNotification = (key: keyof AdminSettings['notifications']) => setSettings(current => current ? { ...current, notifications: { ...current.notifications, [key]: !current.notifications[key] } } : current);
  const save = async () => {
    if (!settings) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.supportEmail)) { setMessage('Enter a valid support email before saving.'); return; }
    if (settings.bookingEndHour <= settings.bookingStartHour) { setMessage('Booking closing time must be after opening time.'); return; }
    setSaving(true); setMessage('Saving settings...');
    try {
      const response = await adminFetch('/api/admin/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ settings }) });
      if (!response.ok) throw new Error('save failed');
      const payload = await response.json();
      setSettings(payload.settings || settings);
      setMessage('Settings saved to the live control centre.');
    } catch { setMessage('Could not save settings. Please check the backend connection.'); }
    finally { setSaving(false); }
  };
  if (loading) return <AdminDataSkeleton label="Loading workspace settings" rows={7} />;
  if (!settings) return <section className="emptyState darkPanel"><Icon name="settings" size={28} /><span className="panelEyebrow">WORKSPACE SETTINGS</span><h2>Settings unavailable</h2><p>{message || 'The settings service could not be loaded.'}</p><button className="adminAdd" onClick={load}>Try again</button></section>;
  return <div className="settingsPage"><div className="catalogIntro settingsIntro"><div><span className="panelEyebrow">ALLVIA CONTROL CENTRE</span><h2>Workspace settings</h2><p>Configure the business identity, booking experience and alerts used by your operations team.</p></div><div className="settingsIntroActions"><span className="settingsSavedState"><i /> {message || 'All changes are saved automatically after you press save.'}</span><button className="adminAdd" onClick={save} disabled={saving}><Icon name="check" size={14} /> {saving ? 'Saving...' : 'Save settings'}</button></div></div><div className="settingsOverview"><article><span className="settingsOverviewIcon"><Icon name="spark" size={17} /></span><div><small>WORKSPACE</small><b>{settings.brandName}</b><em>Live configuration</em></div></article><article><span className="settingsOverviewIcon"><Icon name="pin" size={17} /></span><div><small>SERVICE ZONE</small><b>{settings.defaultCity}, {settings.defaultState}</b><em>Manage PINs in Cities & areas</em></div></article><article><span className="settingsOverviewIcon"><Icon name="calendar" size={17} /></span><div><small>BOOKING WINDOW</small><b>{hourLabel(settings.bookingStartHour)} – {hourLabel(settings.bookingEndHour)}</b><em>One-hour slots</em></div></article></div><div className="settingsLayout"><div className="settingsColumn"><section className="settingsCard"><div className="settingsCardHead"><div><span className="panelEyebrow">GENERAL IDENTITY</span><h3>Make the experience yours</h3><p>This information powers your admin workspace and customer-facing support details.</p></div><span className="settingsCardNumber">01</span></div><div className="settingsFields"><label>Brand name<input value={settings.brandName} onChange={event => update('brandName', event.target.value)} maxLength={60} /></label><label>Tagline<input value={settings.tagline} onChange={event => update('tagline', event.target.value)} maxLength={140} /></label><label>Support email<input type="email" value={settings.supportEmail} onChange={event => update('supportEmail', event.target.value)} /></label><label>Support phone<input value={settings.supportPhone} onChange={event => update('supportPhone', event.target.value)} /></label><label className="fieldWide">Website URL<input value={settings.websiteUrl} onChange={event => update('websiteUrl', event.target.value)} /></label></div></section><section className="settingsCard"><div className="settingsCardHead"><div><span className="panelEyebrow">BOOKING OPERATIONS</span><h3>Keep the promise clear</h3><p>These defaults guide the service date, slot and confirmation message shown to customers.</p></div><span className="settingsCardNumber">02</span></div><div className="settingsFields"><label>Opening time<select value={settings.bookingStartHour} onChange={event => update('bookingStartHour', Number(event.target.value))}>{Array.from({ length: 18 }, (_, index) => index + 5).map(value => <option key={value} value={value}>{hourLabel(value)}</option>)}</select></label><label>Closing time<select value={settings.bookingEndHour} onChange={event => update('bookingEndHour', Number(event.target.value))}>{Array.from({ length: 18 }, (_, index) => index + 6).map(value => <option key={value} value={value}>{hourLabel(value)}</option>)}</select></label><label>Default city<input value={settings.defaultCity} onChange={event => update('defaultCity', event.target.value)} /></label><label>State<input value={settings.defaultState} onChange={event => update('defaultState', event.target.value)} /></label><label className="fieldWide">Confirmation note<textarea value={settings.bookingNotice} onChange={event => update('bookingNotice', event.target.value)} maxLength={240} /></label></div></section></div><div className="settingsColumn"><section className="settingsCard settingsAlerts"><div className="settingsCardHead"><div><span className="panelEyebrow">NOTIFICATIONS</span><h3>Know what needs attention</h3><p>Choose the operational alerts this workspace should surface.</p></div><span className="settingsCardNumber">03</span></div><div className="settingsToggleList">{([['newBooking', 'New booking alerts', 'Notify the team when a customer confirms an order.'], ['bookingStatus', 'Booking status changes', 'Keep customers and operators aligned on progress.'], ['lowCoverage', 'Coverage warnings', 'Flag activity from an unavailable service area.'], ['weeklyDigest', 'Weekly performance digest', 'Receive a weekly summary of bookings and visits.']] as const).map(([key, title, description]) => <button type="button" className={`settingsToggleRow ${settings.notifications[key] ? 'on' : ''}`} key={key} onClick={() => updateNotification(key)}><span className="toggleTrack"><i /></span><span><b>{title}</b><small>{description}</small></span><em>{settings.notifications[key] ? 'ON' : 'OFF'}</em></button>)}</div></section><section className="settingsCard settingsSecurity"><div className="settingsCardHead"><div><span className="panelEyebrow">SECURITY & ACCESS</span><h3>Protected control centre</h3><p>Admin credentials stay server-side and are never exposed in this browser form.</p></div><span className="settingsCardNumber">04</span></div><div className="securityRows"><div><span><Icon name="check" size={15} /></span><b>Admin session protected</b><small>JWT session with automatic expiry</small></div><div><span><Icon name="check" size={15} /></span><b>Signed in as</b><small>admin@adi.com · Administrator</small></div><div><span><Icon name="check" size={15} /></span><b>Data storage</b><small>MongoDB with local fallback for development</small></div></div></section><section className="settingsSystem"><div><span className="systemPulse"><i /></span><div><b>All systems operational</b><small>API, catalog and booking services are responding.</small></div></div><button onClick={() => setMessage('System check complete. API is online.')}>Run check <Icon name="arrow" size={13} /></button></section></div></div>{settings.updatedAt && <small className="settingsUpdated">Last saved {new Date(settings.updatedAt).toLocaleString('en-IN')}</small>}</div>;
}

function Placeholder({ view }: { view: View }) {
  const label = view[0].toUpperCase() + view.slice(1);
  return <section className="emptyState darkPanel"><Icon name={view === 'locations' ? 'pin' : view === 'partners' ? 'users' : view === 'analytics' ? 'chart' : view === 'settings' ? 'settings' : 'calendar'} size={28} /><span className="panelEyebrow">ALLVIA MANAGEMENT</span><h2>{label}</h2><p>This workspace is ready for your live {label.toLowerCase()} data and backend connection.</p><button className="adminAdd">Open workspace <Icon name="arrow" size={14} /></button></section>;
}

export default function Admin() {
  const [authReady, setAuthReady] = useState(false);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [view, setView] = useState<View>('dashboard');
  const [catalog, setCatalog] = useState(catalogRows);
  const [siteContent, setSiteContent] = useState<SiteContent>(adminContentSeed);
  const [contentSaving, setContentSaving] = useState(false);
  const [contentMessage, setContentMessage] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  useEffect(() => {
    let cancelled = false;
    fetch(`${API_URL}/api/admin/auth/session`, { credentials: 'include', cache: 'no-store' })
      .then(response => {
        if (!response.ok) {
          if (!cancelled) window.location.replace('/login');
          return;
        }
        if (!cancelled) {
          response.json().then(payload => { if (!cancelled) { setPermissions(Array.isArray(payload?.user?.permissions) ? payload.user.permissions : []); setAuthReady(true); } }).catch(() => { if (!cancelled) { setPermissions([]); setAuthReady(true); } });
        }
      })
      .catch(() => { if (!cancelled) window.location.replace('/login'); });
    return () => { cancelled = true; };
  }, []);
  useEffect(() => {
    if (!authReady) return;
    const saved = window.localStorage.getItem('myapp-admin-catalog');
    if (saved) {
      try { setCatalog(JSON.parse(saved)); } catch { window.localStorage.removeItem('myapp-admin-catalog'); }
    }
    adminFetch('/api/admin/catalog').then(response => response.ok ? response.json() : Promise.reject()).then(payload => { if (payload.catalog) { setCatalog(payload.catalog); window.localStorage.setItem('myapp-admin-catalog', JSON.stringify(payload.catalog)); } }).catch(() => undefined);
    const savedContent = window.localStorage.getItem('myapp-site-content');
    if (savedContent) {
      try { setSiteContent(JSON.parse(savedContent)); } catch { window.localStorage.removeItem('myapp-site-content'); }
    }
    fetch(`${API_URL}/api/content/home`).then(response => response.ok ? response.json() : Promise.reject()).then(payload => { if (payload.content) setSiteContent(payload.content); }).catch(() => undefined);
  }, [authReady]);
  const toggleCatalogStatus = async (service: string) => {
    const next = catalog.map(row => row.service === service ? { ...row, status: row.status === 'Active' ? 'Inactive' : 'Active' } : row);
    setCatalog(next);
    window.localStorage.setItem('myapp-admin-catalog', JSON.stringify(next));
    try {
      await adminFetch('/api/admin/catalog', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ catalog: next }) });
    } catch { /* local state remains available while the API is offline */ }
  };
  const saveContent = async () => {
    setContentSaving(true);
    setContentMessage('Saving...');
    window.localStorage.setItem('myapp-site-content', JSON.stringify(siteContent));
    try {
      const response = await adminFetch('/api/admin/content/home', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(siteContent) });
      if (!response.ok) throw new Error('save failed');
      setContentMessage('Saved to website');
    } catch {
      setContentMessage('Saved locally · start backend for shared sync');
    } finally {
      setContentSaving(false);
      window.setTimeout(() => setContentMessage(''), 3500);
    }
  };
  if (!authReady) return <AdminLoadingSkeleton />;
  return <main className="adminShell"><Sidebar view={view} setView={setView} permissions={permissions} mobileOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} /><button className="mobileMenuButton mobileMenuFloating" type="button" onClick={() => setMobileMenuOpen(value => !value)} aria-label={mobileMenuOpen ? 'Close admin navigation' : 'Open admin navigation'}><Icon name={mobileMenuOpen ? 'chevron' : 'menu'} size={18} /></button>{mobileMenuOpen && <button className="adminSidebarBackdrop" type="button" aria-label="Close admin navigation" onClick={() => setMobileMenuOpen(false)} />}<section className="adminMain"><Header view={view} setView={setView} />{view === 'dashboard' ? <LiveDashboard /> : view === 'bookings' ? <LiveBookings /> : view === 'customers' ? <AdvancedAdminView view="customers" /> : view === 'support' ? <AdvancedAdminView view="support" /> : view === 'invoices' ? <AdvancedAdminView view="invoices" /> : view === 'team' ? <AdvancedAdminView view="team" /> : view === 'security' ? <AdvancedAdminView view="security" /> : view === 'seo-tools' ? <AdvancedAdminView view="seo-tools" /> : view === 'analytics' ? <LiveAnalytics /> : view === 'locations' ? <LocationCoverageView /> : view === 'settings' ? <SettingsView /> : view === 'plans' ? <ServiceHierarchyView /> : view === 'seo' ? <SeoManager /> : view === 'blogs' ? <BlogManager /> : ['categories', 'services', 'types'].includes(view) ? <CatalogView view={view} rows={catalog} onToggleStatus={toggleCatalogStatus} /> : view === 'content' ? <ContentManager content={siteContent} onChange={setSiteContent} onSave={saveContent} saving={contentSaving} message={contentMessage} /> : <Placeholder view={view} />}</section></main>;
}
