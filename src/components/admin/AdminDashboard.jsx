import React, { useState, useEffect, useRef } from 'react';
import AdminSidebar from './AdminSidebar.jsx';
import AdminOverview from './AdminOverview.jsx';
import AdminProducts from './AdminProducts.jsx';
import AdminOrders from './AdminOrders.jsx';
import AdminSettings from './AdminSettings.jsx';
import AdminSecurityChecklist from './AdminSecurityChecklist.jsx';
import AdminApiInspector from './AdminApiInspector.jsx';

export default function AdminDashboard({
  session,
  products,
  orders,
  settings,
  apiLogs,
  auditEvents,
  productService,
  orderService,
  settingsService,
  onSignOut,
  onRenewSession,
  onViewStorefront,
  showToast,
}) {
  const [tab, setTab] = useState('overview');
  const [remainingSec, setRemainingSec] = useState(0);
  const onSignOutRef = useRef(onSignOut);

  useEffect(() => {
    onSignOutRef.current = onSignOut;
  }, [onSignOut]);

  useEffect(() => {
    const tick = () => {
      const left = Math.max(0, Math.floor((session.expiresAt - Date.now()) / 1000));
      setRemainingSec(left);
      if (left <= 0) onSignOutRef.current();
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => {
      clearInterval(timer);
    };
  }, [session.expiresAt]);

  return (
    <div className="min-h-screen bg-marble flex flex-col lg:flex-row">
      <AdminSidebar
        storeName={settings.storeName}
        activeTab={tab}
        onSelectTab={setTab}
        remainingSec={remainingSec}
        onRenewSession={onRenewSession}
        onViewStorefront={onViewStorefront}
        onSignOut={onSignOut}
      />

      <main className="flex-1 p-5 sm:p-8 overflow-y-auto">
        {tab === 'overview' && (
          <AdminOverview products={products} orders={orders} settings={settings} />
        )}
        {tab === 'products' && (
          <AdminProducts
            products={products}
            settings={settings}
            productService={productService}
          />
        )}
        {tab === 'orders' && (
          <AdminOrders orders={orders} settings={settings} orderService={orderService} />
        )}
        {tab === 'settings' && (
          <AdminSettings settings={settings} settingsService={settingsService} />
        )}
        {tab === 'security' && (
          <AdminSecurityChecklist
            auditEvents={auditEvents}
            session={session}
            showToast={showToast}
          />
        )}
        {tab === 'api' && <AdminApiInspector logs={apiLogs} />}
      </main>
    </div>
  );
}