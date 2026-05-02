import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  Legend
} from 'recharts';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [period, setPeriod] = useState('daily');
  const [analyticsData, setAnalyticsData] = useState([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [lowStockAlerts, setLowStockAlerts] = useState([]);
  const [inventoryLoading, setInventoryLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/dashboard-stats');
        if (res.data.success) {
          setStats(res.data);
        } else {
          setError(res.data.message || 'Failed to load dashboard data');
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Error loading dashboard data');
      } finally {
        setLoading(false);
      }
    };

    const fetchLowStock = async () => {
        setInventoryLoading(true);
        try {
            const res = await api.get('/admin/products/low-stock?threshold=10');
            if (res.data.success) {
                setLowStockAlerts(res.data.products);
            }
        } catch (err) {
            console.error('Error fetching low stock:', err);
        } finally {
            setInventoryLoading(false);
        }
    };

    fetchStats();
    fetchLowStock();
  }, []);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setAnalyticsLoading(true);
      try {
        const res = await api.get(`/admin/analytics?period=${period}`);
        if (res.data.success) {
          setAnalyticsData(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching analytics:', err);
      } finally {
        setAnalyticsLoading(false);
      }
    };
    fetchAnalytics();
  }, [period]);

  const handleSync = () => {
    setLoading(true);
    setInventoryLoading(true);
    setAnalyticsLoading(true);
    
    // Re-fetch all
    const fetchAll = async () => {
        try {
            const [statsRes, lowStockRes, analyticsRes] = await Promise.all([
                api.get('/admin/dashboard-stats'),
                api.get('/admin/products/low-stock?threshold=10'),
                api.get(`/admin/analytics?period=${period}`)
            ]);
            
            if (statsRes.data.success) setStats(statsRes.data);
            if (lowStockRes.data.success) setLowStockAlerts(lowStockRes.data.products);
            if (analyticsRes.data.success) setAnalyticsData(analyticsRes.data.data);
        } catch (err) {
            console.error('Sync failed:', err);
        } finally {
            setLoading(false);
            setInventoryLoading(false);
            setAnalyticsLoading(false);
        }
    };
    fetchAll();
  };

  if (error && !stats) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-red-500">
         <span className="material-symbols-outlined text-4xl mb-4 opacity-50">error</span>
         <p className="font-label text-xs tracking-[0.2em] uppercase text-red-500/80">{error}</p>
         <button onClick={() => window.location.reload()} className="mt-4 text-xs underline">Retry</button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="font-headline text-2xl text-on-surface">Mission Control</h2>
          <p className="text-[10px] uppercase tracking-widest text-outline mt-1 italic">Real-time business health and actionable indicators</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={handleSync} 
            disabled={loading || inventoryLoading || analyticsLoading}
            className="flex items-center gap-2 px-4 py-2 bg-surface-container-low border border-outline-variant/10 hover:border-primary/30 transition-all text-[10px] uppercase tracking-widest font-label disabled:opacity-50"
          >
            <span className={`material-symbols-outlined text-sm ${(loading || inventoryLoading || analyticsLoading) ? 'animate-spin' : ''}`}>sync</span>
            Sync Data
          </button>
          <div className="flex bg-surface-container-low p-1 border border-outline-variant/10 rounded-sm">
             {['daily', 'weekly', 'monthly'].map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-4 py-1.5 font-label text-[9px] uppercase tracking-widest transition-all ${
                    period === p 
                      ? 'bg-primary text-on-primary shadow-sm' 
                      : 'text-outline hover:text-on-surface'
                  }`}
                >
                  {p}
                </button>
             ))}
          </div>
        </div>
      </div>

      {/* Critical Actions Row */}
      <div className="mb-10">
        <h3 className="font-label text-[10px] tracking-[0.2em] uppercase text-outline mb-6 flex items-center gap-2">
            <span className="material-symbols-outlined text-sm text-red-500">task_alt</span>
            Critical Actions Needed
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard 
                title="Pending Refunds" 
                value={stats?.pendingRefunds} 
                trend={stats?.pendingRefunds > 0 ? 'Urgent Action' : 'All Clear'} 
                icon="undo" 
                isUrgent={stats?.pendingRefunds > 0}
                colorClass={stats?.pendingRefunds > 0 ? "border-orange-500/30 bg-orange-500/[0.02]" : ""}
                loading={loading}
            />
            <StatCard 
                title="Cashback Reviews" 
                value={stats?.pendingReviews} 
                trend={stats?.pendingReviews > 0 ? 'Moderate Now' : 'Queue Empty'} 
                icon="reviews" 
                isUrgent={stats?.pendingReviews > 0}
                colorClass={stats?.pendingReviews > 0 ? "border-blue-500/30 bg-blue-500/[0.02]" : ""}
                loading={loading}
            />
            <StatCard 
                title="Delayed Shipments" 
                value={stats?.delayedOrders} 
                trend={stats?.delayedOrders > 0 ? 'Late (>48h)' : 'Processing On-time'} 
                icon="schedule" 
                isUrgent={stats?.delayedOrders > 0}
                colorClass={stats?.delayedOrders > 0 ? "border-red-500/30 bg-red-500/[0.02]" : ""}
                loading={loading}
            />
        </div>
      </div>
      
      <div className="mb-10">
        <h3 className="font-label text-[10px] tracking-[0.2em] uppercase text-outline mb-6 flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">monitoring</span>
            Business Health
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 desktop:grid-cols-4 gap-6">
            <StatCard 
                title="Total Revenue" 
                value={stats?.totalRevenue !== undefined ? `₹${stats.totalRevenue.toLocaleString('en-IN')}` : null} 
                trend="Gross Sales" 
                icon="payments" 
                loading={loading}
            />
            <StatCard 
                title="Active Orders" 
                value={stats?.activeOrders} 
                trend="Fulfillment" 
                icon="shopping_bag" 
                loading={loading}
            />
            <StatCard 
                title="Low Stock Warning" 
                value={stats?.lowStockCount} 
                trend={stats?.lowStockCount > 0 ? 'Restock Soon' : 'Healthy'}
                icon="inventory_2" 
                isUrgent={stats?.lowStockCount > 0}
                loading={loading}
            />
            <StatCard 
                title="Registered Users" 
                value={stats?.registeredUsers} 
                trend="Total Reach" 
                icon="group" 
                loading={loading}
            />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 desktop:grid-cols-2 gap-8 mb-10">
         {/* Revenue Chart */}
         <div className="bg-background border border-outline-variant/10 p-6 shadow-sm">
            <h3 className="font-label text-[10px] tracking-[0.2em] uppercase text-outline mb-6">Revenue Trend</h3>
            <div className="h-[300px] w-full">
               {analyticsLoading ? (
                 <div className="h-full w-full flex items-center justify-center">
                    <span className="material-symbols-outlined animate-spin text-outline opacity-30">refresh</span>
                 </div>
               ) : (
                 <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analyticsData}>
                       <defs>
                          <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#2D2D2D" stopOpacity={0.1}/>
                             <stop offset="95%" stopColor="#2D2D2D" stopOpacity={0}/>
                          </linearGradient>
                       </defs>
                       <XAxis dataKey="label" fontSize={10} tickLine={false} axisLine={false} />
                       <YAxis fontSize={10} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value >= 1000 ? (value/1000).toFixed(1) + 'k' : value}`} />
                       <Tooltip 
                         contentStyle={{ backgroundColor: '#fff', border: '1px solid #eee', fontSize: '10px' }}
                         formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']}
                       />
                       <Area type="linear" dataKey="revenue" stroke="#2D2D2D" fillOpacity={1} fill="url(#colorRev)" strokeWidth={2} />
                    </AreaChart>
                 </ResponsiveContainer>
               )}
            </div>
         </div>

         {/* Order Volume Chart */}
         <div className="bg-background border border-outline-variant/10 p-6 shadow-sm">
            <h3 className="font-label text-[10px] tracking-[0.2em] uppercase text-outline mb-6">Order Volume</h3>
            <div className="h-[300px] w-full">
               {analyticsLoading ? (
                 <div className="h-full w-full flex items-center justify-center">
                    <span className="material-symbols-outlined animate-spin text-outline opacity-30">refresh</span>
                 </div>
               ) : (
                 <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analyticsData}>
                       <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                       <XAxis dataKey="label" fontSize={10} tickLine={false} axisLine={false} />
                       <YAxis fontSize={10} tickLine={false} axisLine={false} />
                       <Tooltip 
                         contentStyle={{ backgroundColor: '#fff', border: '1px solid #eee', fontSize: '10px' }}
                       />
                       <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em' }} />
                       <Line type="linear" dataKey="orders" name="Orders" stroke="#000" strokeWidth={2} dot={{ r: 4, fill: '#000' }} activeDot={{ r: 6 }} />
                    </LineChart>
                 </ResponsiveContainer>
               )}
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 desktop:grid-cols-3 gap-8 mb-10">
          <div className="md:col-span-1 desktop:col-span-2 bg-background border border-outline-variant/20 p-8 shadow-sm min-h-[400px]">
             <div className="flex justify-between items-center mb-6">
                <h3 className="font-label text-[10px] tracking-[0.2em] uppercase text-outline">Recent Activity</h3>
             </div>
             {loading ? (
                <div className="space-y-6">
                    {[1,2,3,4,5].map(i => (
                        <div key={i} className="flex items-center gap-4 animate-pulse">
                            <div className="w-10 h-10 rounded-full bg-surface-container flex-shrink-0"></div>
                            <div className="flex-1 space-y-2">
                                <div className="h-3 bg-surface-container rounded-sm w-[60%]"></div>
                                <div className="h-2 bg-surface-container rounded-sm w-[30%]"></div>
                            </div>
                        </div>
                    ))}
                </div>
             ) : stats?.recentActivity && stats.recentActivity.length > 0 ? (
                <div className="space-y-4">
                    {stats.recentActivity.map((order, idx) => (
                       <div key={order._id || idx} className="flex items-center gap-4 p-4 border-b border-outline-variant/10 last:border-0 hover:bg-surface-container-low transition-colors">
                           <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                               <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                           </div>
                           <div className="flex-1">
                               <p className="font-body text-sm text-on-surface">
                                   <span className="font-semibold">{order.user?.name || 'A customer'}</span> placed an order totaling <span className="font-semibold">₹{order.totalPrice?.toLocaleString('en-IN')}</span>
                               </p>
                               <p className="font-label text-[10px] tracking-widest text-outline uppercase mt-1">
                                   {new Date(order.createdAt).toLocaleString()} • {order.orderStatus}
                               </p>
                           </div>
                           <div>
                               <span className={`font-label text-[9px] tracking-widest px-2 py-1 uppercase ${
                                 order.orderStatus === 'delivered' ? 'bg-green-500/10 text-green-600' : 
                                 order.orderStatus === 'cancelled' ? 'bg-red-500/10 text-red-600' :
                                 'bg-blue-500/10 text-blue-600'
                               }`}>
                                   {order.orderStatus}
                               </span>
                           </div>
                       </div>
                    ))}
                </div>
             ) : (
                <div className="flex flex-col items-center justify-center py-20 text-on-surface-variant">
                    <span className="material-symbols-outlined text-4xl mb-4 opacity-20">hourglass_empty</span>
                    <p className="font-body text-sm">No recent activity to display.</p>
                </div>
             )}
          </div>

          <div className="bg-background border border-red-500/20 p-8 shadow-sm relative overflow-hidden">
             <div className="absolute top-0 right-0 p-2 opacity-5">
                <span className="material-symbols-outlined text-[120px]">warning</span>
             </div>
             <h3 className="font-label text-[10px] tracking-[0.2em] uppercase text-red-500 mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">notifications_active</span>
                Inventory Alerts
             </h3>
             
             {inventoryLoading ? (
                <div className="space-y-4">
                    {[1,2,3].map(i => (
                        <div key={i} className="p-4 bg-surface-container/30 border-l-2 border-outline-variant/30 animate-pulse">
                            <div className="h-3 bg-surface-container rounded-sm w-[80%] mb-2"></div>
                            <div className="h-2 bg-surface-container rounded-sm w-[40%]"></div>
                        </div>
                    ))}
                </div>
             ) : lowStockAlerts.length > 0 ? (
                <div className="space-y-4">
                   {lowStockAlerts.slice(0, 5).map((product) => (
                      <div key={product._id} className="p-4 bg-red-500/5 border-l-2 border-red-500">
                         <h4 className="font-body text-xs font-semibold text-on-surface truncate">{product.name}</h4>
                         <div className="mt-2 space-y-1">
                            {product.lowStockVariants.map((v, i) => (
                               <div key={i} className="flex justify-between items-center text-[10px] font-label uppercase">
                                  <span className="text-outline">{v.color} / {v.size}</span>
                                  <span className="text-red-600 font-bold">{v.stock} left</span>
                               </div>
                            ))}
                         </div>
                      </div>
                   ))}
                   {lowStockAlerts.length > 5 && (
                      <p className="text-[10px] text-center text-outline mt-4 uppercase tracking-[0.1em]">
                         + {lowStockAlerts.length - 5} more items low in stock
                      </p>
                   )}
                </div>
             ) : (
                <div className="flex flex-col items-center justify-center py-20 text-on-surface-variant">
                    <span className="material-symbols-outlined text-4xl mb-4 opacity-20">check_circle</span>
                    <p className="font-body text-sm">Inventory healthy.</p>
                </div>
             )}
          </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, trend, icon, isUrgent, colorClass, loading }) {
   const isPositive = trend?.startsWith('+');
   const isNeutral = trend?.startsWith('0') || trend?.includes('Healthy') || trend?.includes('All Clear') || trend?.includes('On-time');
   
   return (
      <div className={`bg-background border p-6 flex flex-col shadow-sm transition-all min-h-[140px] ${colorClass || (isUrgent ? 'border-red-500/30 bg-red-500/[0.02]' : 'border-outline-variant/10 hover:border-primary/20')}`}>
         <div className="flex justify-between items-start mb-4">
            <div className={`w-10 h-10 flex items-center justify-center ${isUrgent ? 'bg-red-500/10 text-red-500' : 'bg-primary/5 text-primary'}`}>
                {loading ? <div className="w-5 h-5 bg-surface-container rounded-sm animate-pulse"></div> : <span className="material-symbols-outlined">{icon}</span>}
            </div>
            {!loading && trend && (
                <span className={`font-label text-[9px] tracking-widest px-2 py-1 uppercase ${isUrgent ? 'bg-red-500/10 text-red-600 font-bold' : isPositive ? 'bg-green-500/10 text-green-600' : isNeutral ? 'bg-outline-variant/10 text-outline' : 'bg-surface-container text-outline'}`}>
                {trend}
                </span>
            )}
            {loading && <div className="h-4 w-12 bg-surface-container rounded-sm animate-pulse"></div>}
         </div>
         <h4 className="font-label text-[10px] uppercase text-on-surface-variant tracking-wider mb-2">{title}</h4>
         {loading ? (
            <div className="h-8 w-24 bg-surface-container rounded-sm animate-pulse"></div>
         ) : (
            <p className="font-headline text-2xl text-on-surface">{value ?? 0}</p>
         )}
      </div>
   );
}
