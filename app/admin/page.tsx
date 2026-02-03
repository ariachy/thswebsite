// ============================================
// FILE: app/admin/page.tsx
// Admin Dashboard - Fixed CateringLead query
// 
// FIX: Changed `contacted: false` to `read: false`
// The CateringLead model uses `read`, not `contacted`
// ============================================

import Link from 'next/link';
import prisma from '@/lib/db';
import {
  UtensilsCrossed,
  MessageSquare,
  TrendingUp,
  ArrowRight,
  Image as ImageIcon,
  FileText,
  Users,
  BookOpen,
  HelpCircle,
  Settings,
} from 'lucide-react';

// Fetch dashboard stats with safe error handling
async function getStats() {
  try {
    const [
      heroSlides,
      categories,
      faqCount,
      menuItems,
      unreadMessages,
      blogPosts,
      totalCatering,
      unreadCatering,
      totalMessages,
    ] = await Promise.all([
      prisma.heroSlide.count({ where: { active: true } }).catch(() => 0),
      prisma.category.count({ where: { active: true } }).catch(() => 0),
      prisma.fAQ.count({ where: { active: true } }).catch(() => 0),
      prisma.menuItem.count({ where: { available: true } }).catch(() => 0),
      prisma.contactMessage.count({ where: { read: false } }).catch(() => 0),
      prisma.blogPost.count({ where: { published: true } }).catch(() => 0),
      prisma.cateringLead.count().catch(() => 0),
      // FIX: Changed from `contacted: false` to `read: false`
      prisma.cateringLead.count({ where: { read: false } }).catch(() => 0),
      prisma.contactMessage.count().catch(() => 0),
    ]);

    return {
      heroSlides,
      categories,
      faqCount,
      menuItems,
      unreadMessages,
      blogPosts,
      totalCatering,
      unreadCatering,
      totalMessages,
    };
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return {
      heroSlides: 0,
      categories: 0,
      faqCount: 0,
      menuItems: 0,
      unreadMessages: 0,
      blogPosts: 0,
      totalCatering: 0,
      unreadCatering: 0,
      totalMessages: 0,
    };
  }
}

// Fetch recent messages
async function getRecentMessages() {
  try {
    return await prisma.contactMessage.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
    });
  } catch {
    return [];
  }
}

// Fetch recent catering leads
async function getRecentCatering() {
  try {
    return await prisma.cateringLead.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
    });
  } catch {
    return [];
  }
}

export default async function AdminDashboard() {
  const stats = await getStats();
  const recentMessages = await getRecentMessages();
  const recentCatering = await getRecentCatering();

  const statCards = [
    {
      label: 'Menu Items',
      value: stats.menuItems,
      icon: UtensilsCrossed,
      color: 'bg-green-500',
      href: '/admin/menu/items',
    },
    {
      label: 'Categories',
      value: stats.categories,
      icon: UtensilsCrossed,
      color: 'bg-blue-500',
      href: '/admin/menu/categories',
    },
    {
      label: 'Unread Messages',
      value: stats.unreadMessages,
      icon: MessageSquare,
      color: stats.unreadMessages > 0 ? 'bg-orange-500' : 'bg-gray-400',
      href: '/admin/leads',
    },
    {
      label: 'Catering Leads',
      value: stats.unreadCatering,
      icon: Users,
      color: stats.unreadCatering > 0 ? 'bg-purple-500' : 'bg-gray-400',
      href: '/admin/leads',
    },
    {
      label: 'Blog Posts',
      value: stats.blogPosts,
      icon: BookOpen,
      color: 'bg-indigo-500',
      href: '/admin/blog/posts',
    },
    {
      label: 'Hero Slides',
      value: stats.heroSlides,
      icon: ImageIcon,
      color: 'bg-cyan-500',
      href: '/admin/content/hero',
    },
    {
      label: 'FAQ Items',
      value: stats.faqCount,
      icon: HelpCircle,
      color: 'bg-teal-500',
      href: '/admin/content/faq',
    },
    {
      label: 'Total Messages',
      value: stats.totalMessages,
      icon: TrendingUp,
      color: 'bg-gray-500',
      href: '/admin/leads',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-brand-primary to-brand-primary-dark rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Welcome back! 👋</h1>
        <p className="opacity-90">Here&apos;s what&apos;s happening with your website today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow border"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2.5 rounded-lg ${stat.color}`}>
                <stat.icon className="h-5 w-5 text-white" />
              </div>
              <ArrowRight className="h-4 w-4 text-gray-400" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </Link>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Messages */}
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="p-5 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Recent Messages</h2>
              <Link
                href="/admin/leads"
                className="text-brand-primary hover:underline text-sm font-medium"
              >
                View all
              </Link>
            </div>
          </div>
          <div className="divide-y divide-gray-100">
            {recentMessages.length > 0 ? (
              recentMessages.map((message) => (
                <div key={message.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                      message.read ? 'bg-gray-300' : 'bg-orange-500'
                    }`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {message.name}
                        </p>
                        <span className="text-xs text-gray-400">
                          {new Date(message.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 truncate">{message.email}</p>
                      <p className="text-sm text-gray-600 mt-1 line-clamp-1">
                        {message.subject || message.message}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-400">
                <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No messages yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Catering Leads */}
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="p-5 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Catering Inquiries</h2>
              <Link
                href="/admin/leads"
                className="text-brand-primary hover:underline text-sm font-medium"
              >
                View all
              </Link>
            </div>
          </div>
          <div className="divide-y divide-gray-100">
            {recentCatering.length > 0 ? (
              recentCatering.map((lead) => (
                <div key={lead.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                      lead.read ? 'bg-gray-300' : 'bg-purple-500'
                    }`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {lead.name}
                        </p>
                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                          lead.status === 'new' ? 'bg-blue-100 text-blue-700' :
                          lead.status === 'contacted' ? 'bg-yellow-100 text-yellow-700' :
                          lead.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {lead.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 truncate">{lead.email}</p>
                      {lead.eventType && (
                        <p className="text-sm text-gray-600 mt-1">
                          {lead.eventType} {lead.guestCount ? `• ${lead.guestCount} guests` : ''}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-400">
                <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No catering inquiries yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border p-5">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Add Menu Item', href: '/admin/menu/items', icon: UtensilsCrossed },
            { label: 'Write Blog Post', href: '/admin/blog/posts', icon: BookOpen },
            { label: 'Edit Settings', href: '/admin/settings', icon: Settings },
            { label: 'View Website', href: '/', icon: TrendingUp, external: true },
          ].map(action => (
            <Link
              key={action.label}
              href={action.href}
              target={action.external ? '_blank' : undefined}
              className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-brand-accent hover:bg-brand-accent/5 transition-colors"
            >
              <action.icon className="h-5 w-5 text-brand-primary" />
              <span className="text-sm font-medium text-gray-700">{action.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
