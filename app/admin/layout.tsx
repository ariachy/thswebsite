'use client';

import { useSession, signOut } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  UtensilsCrossed,
  FileText,
  PenSquare,
  MessageSquare,
  Briefcase,
  Settings,
  LogOut,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Users,
  ExternalLink,
  Clock,
  Link2,
  Star,
  ShoppingBag,
} from 'lucide-react';

interface NavItem {
  label: string;
  href?: string;
  icon: any;
  children?: { label: string; href: string }[];
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  {
    label: 'Menu',
    icon: UtensilsCrossed,
    children: [
      { label: 'Categories', href: '/admin/menu/categories' },
      { label: 'Items', href: '/admin/menu/items' },
      { label: 'Dietary Tags', href: '/admin/menu/dietary-tags' },
      { label: 'Allergens', href: '/admin/menu/allergens' },
    ],
  },
  {
    label: 'Pages',
    icon: FileText,
    children: [
      { label: 'Homepage', href: '/admin/pages/homepage' },
      { label: 'Concept', href: '/admin/pages/concept' },
      { label: 'Contact', href: '/admin/pages/contact' },
      { label: 'Catering', href: '/admin/pages/catering' },
      { label: 'Catering offer', href: '/admin/pages/catering-offer' },
      { label: 'Ad landing page', href: '/admin/pages/landing' },
    ],
  },
  {
    label: 'Blog',
    icon: PenSquare,
    children: [
      { label: 'Posts', href: '/admin/blog/posts' },
      { label: 'Tags', href: '/admin/blog/tags' },
    ],
  },
  { label: 'Catering orders', href: '/admin/catering-orders', icon: ShoppingBag },
  {
    label: 'Leads',
    href: '/admin/leads/',
    icon: MessageSquare,
  },
  { label: 'Job applications', href: '/admin/applications', icon: Briefcase },
  { label: 'Users', href: '/admin/users', icon: Users },
  { label: 'Hours', href: '/admin/hours', icon: Clock },
  { label: 'Happy Links', href: '/admin/links', icon: Link2 },
  { label: 'Reviews', href: '/admin/reviews', icon: Star },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<string[]>(['Menu', 'Pages']);
  const [newOrders, setNewOrders] = useState(0);

  // Count of new catering orders, shown on the menu (checked on every page change and each minute)
  useEffect(() => {
    if (!session || pathname === '/admin/login') return;
    let stop = false;
    const check = async () => {
      try {
        const res = await fetch('/api/admin/leads/catering?status=new', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (!stop) setNewOrders(Number(data?.counts?.new) || 0);
      } catch {
        /* keep the last count */
      }
    };
    check();
    const t = setInterval(check, 60000);
    return () => {
      stop = true;
      clearInterval(t);
    };
  }, [session, pathname]);

  // Don't show sidebar on login page
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  // Loading state
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#013036]" />
      </div>
    );
  }

  // Not authenticated
  if (!session) {
    return <>{children}</>;
  }

  const toggleSection = (label: string) => {
    setExpandedSections((prev) =>
      prev.includes(label) ? prev.filter((s) => s !== label) : [...prev, label]
    );
  };

  const isActive = (href: string) => pathname === href;
  const isSectionActive = (item: NavItem) =>
    item.children?.some((c) => pathname === c.href || pathname.startsWith(c.href + '/'));

  return (
    <div className="h-screen flex bg-gray-50 overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#013036] text-white flex flex-col h-screen transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo - Fixed at top */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between flex-shrink-0">
          <Link href="/admin" className="flex items-center gap-2.5">
            <img
              src="/images/brand/logos/trademark-light.png"
              alt="The Happy Salad"
              className="w-7 h-8 object-contain"
            />
            <div>
              <p className="font-bold text-sm leading-tight">The Happy Salad</p>
              <p className="text-xs text-white/50">Admin Panel</p>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 hover:bg-white/10 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation - Scrollable middle section */}
        <nav className="flex-1 py-4 overflow-y-auto min-h-0">
          {navItems.map((item) => {
            if (item.href) {
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                    isActive(item.href)
                      ? 'bg-white/15 text-[#F9AF17] border-r-2 border-[#F9AF17]'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span className="flex-1">{item.label}</span>
                  {item.href === '/admin/catering-orders' && newOrders > 0 && (
                    <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#F9AF17] text-[#013036] text-xs font-bold flex items-center justify-center">
                      {newOrders}
                    </span>
                  )}
                </Link>
              );
            }

            // Collapsible section
            const expanded = expandedSections.includes(item.label);
            const sectionActive = isSectionActive(item);

            return (
              <div key={item.label}>
                <button
                  onClick={() => toggleSection(item.label)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                    sectionActive
                      ? 'text-white'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span className="flex-1 text-left">{item.label}</span>
                  {expanded ? (
                    <ChevronDown className="w-3 h-3" />
                  ) : (
                    <ChevronRight className="w-3 h-3" />
                  )}
                </button>
                {expanded &&
                  item.children?.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 pl-11 pr-4 py-2 text-sm transition-colors ${
                        isActive(child.href) || pathname.startsWith(child.href + '/')
                          ? 'bg-white/15 text-[#F9AF17] border-r-2 border-[#F9AF17]'
                          : 'text-white/50 hover:bg-white/10 hover:text-white/80'
                      }`}
                    >
                      {child.label}
                    </Link>
                  ))}
              </div>
            );
          })}
        </nav>

        {/* User info - Fixed at bottom */}
        <div className="p-4 border-t border-white/10 flex-shrink-0">
          {/* View Site Link */}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors mb-3 px-1"
          >
            <ExternalLink className="w-4 h-4" />
            View Site
          </a>

          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-[#F9AF17] flex items-center justify-center text-[#013036] font-bold text-sm">
              {session.user?.name?.[0] || 'A'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{session.user?.name || 'Admin'}</p>
              <p className="text-xs text-white/50 truncate">{session.user?.email}</p>
              <button
                onClick={() => signOut({ callbackUrl: '/admin/login' })}
                className="flex items-center gap-1 text-xs text-white/50 hover:text-white transition-colors"
              >
                <LogOut className="w-3 h-3" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">
        {/* Mobile header */}
        <div className="lg:hidden flex items-center gap-3 p-4 border-b bg-white flex-shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-semibold text-[#013036]">The Happy Salad</span>
        </div>

        {/* Page content — scrollable */}
        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
