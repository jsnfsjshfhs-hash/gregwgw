/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Home as HomeIcon, 
  ShoppingBag, 
  Info, 
  User, 
  CheckCircle2, 
  Target, 
  Plus, 
  ChevronRight,
  TrendingUp,
  Package,
  AlertTriangle,
  Bell,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PRODUCTS } from './constants';
import { View, Product, PaymentType, SavingGoal, Order, OrderStatus } from './types';

// Components
const Navbar = ({ activeView, setView }: { activeView: View; setView: (v: View) => void }) => (
  <nav className="fixed top-0 left-0 right-0 z-50 bg-tactical-black/80 backdrop-blur-md border-b border-tactical-steel/20 px-4 py-3">
    <div className="max-w-7xl mx-auto flex items-center justify-between">
      <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('home')}>
        <div className="w-8 h-8 bg-tactical-green flex items-center justify-center rounded-sm skew-x-[-12deg]">
          <Target className="text-white w-5 h-5 skew-x-[12deg]" />
        </div>
        <span className="font-black text-xl tracking-tighter uppercase italic">GEL OPS</span>
      </div>
      
      <div className="hidden md:flex items-center gap-8">
        {(['home', 'products', 'how-to-buy', 'profile'] as View[]).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`text-xs font-bold uppercase tracking-[0.2em] transition-all hover:text-tactical-green-light ${
              activeView === v ? 'text-tactical-green' : 'text-slate-400'
            }`}
          >
            {v.replace('-', ' ')}
            {activeView === v && (
              <motion.div layoutId="navline" className="h-0.5 bg-tactical-green mt-1" />
            )}
          </button>
        ))}
      </div>

      <div className="md:hidden">
         <button onClick={() => setView('profile')} className="p-2 bg-tactical-gray border border-tactical-steel/30 rounded-full text-slate-400">
           <User size={18} />
         </button>
      </div>
    </div>
  </nav>
);

const Notification = ({ message, onClose }: { message: string, onClose: () => void }) => (
  <motion.div 
    initial={{ x: 300, opacity: 0 }}
    animate={{ x: 0, opacity: 1 }}
    exit={{ x: 300, opacity: 0 }}
    className="fixed bottom-4 right-4 z-[100] bg-tactical-green-light text-white px-6 py-4 rounded-lg shadow-[0_0_20px_rgba(106,124,74,0.4)] flex items-center gap-4"
  >
    <CheckCircle2 size={24} />
    <span className="font-bold">{message}</span>
    <button onClick={onClose}><X size={18} /></button>
  </motion.div>
);

export default function App() {
  const [view, setView] = useState<View>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [savings, setSavings] = useState<SavingGoal[]>(() => {
    const saved = localStorage.getItem('gel_ops_savings');
    return saved ? JSON.parse(saved) : [];
  });
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('gel_ops_orders');
    return saved ? JSON.parse(saved) : [];
  });
  const [notification, setNotification] = useState<string | null>(null);
  const [savingAmount, setSavingAmount] = useState<string>('');

  useEffect(() => {
    localStorage.setItem('gel_ops_savings', JSON.stringify(savings));
    localStorage.setItem('gel_ops_orders', JSON.stringify(orders));
  }, [savings, orders]);

  const playTacticalSound = (type: 'success' | 'complete') => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      if (type === 'success') {
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.1);
      } else {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.2);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.3);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.3);
      }
    } catch (e) {
      console.log('Audio not supported or blocked');
    }
  };

  const notify = (msg: string, type: 'success' | 'complete' = 'success') => {
    setNotification(msg);
    playTacticalSound(type);
    setTimeout(() => setNotification(null), 3000);
  };

  const handlePayFull = (product: Product) => {
    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9),
      productId: product.id,
      amountPaid: product.price,
      date: Date.now(),
      status: OrderStatus.PAID,
      paymentType: PaymentType.FULL
    };
    setOrders([...orders, newOrder]);
    setSelectedProduct(null);
    notify('สั่งซื้อสำเร็จ! สถานะ: ชำระเงินแล้ว รอจัดส่ง');
    setView('profile');
  };

  const handleStartSavings = (product: Product) => {
    const existing = savings.find(s => s.productId === product.id && s.status === OrderStatus.SAVING);
    if (existing) {
      setView('profile');
      setSelectedProduct(null);
      return;
    }

    const newGoal: SavingGoal = {
      id: Math.random().toString(36).substr(2, 9),
      productId: product.id,
      targetAmount: product.price,
      currentAmount: 0,
      updatedAt: Date.now(),
      status: OrderStatus.SAVING,
      history: []
    };
    setSavings([...savings, newGoal]);
    setSelectedProduct(null);
    notify('เริ่มการออมเงินแล้ว! ไปที่โปรไฟล์เพื่อออมยอดแรก');
    setView('profile');
  };

  const handleAddSaving = (goalId: string, amount: number) => {
    if (amount <= 0) return;
    
    setSavings(prev => prev.map(goal => {
      if (goal.id === goalId) {
        const newTotal = goal.currentAmount + amount;
        const reached = newTotal >= goal.targetAmount;
        
        if (reached) {
          notify('คุณออมครบแล้ว! สามารถรับสินค้าได้', 'complete');
          const newOrder: Order = {
            id: Math.random().toString(36).substr(2, 9),
            productId: goal.productId,
            amountPaid: newTotal,
            date: Date.now(),
            status: OrderStatus.PAID,
            paymentType: PaymentType.SAVINGS
          };
          setOrders([...orders, newOrder]);
          return { ...goal, currentAmount: newTotal, status: OrderStatus.PAID };
        } else {
          notify(`ออมสำเร็จ! +${amount} บาท`);
        }

        return {
          ...goal,
          currentAmount: newTotal,
          updatedAt: Date.now(),
          history: [...goal.history, { date: Date.now(), amount }]
        };
      }
      return goal;
    }));
    setSavingAmount('');
  };

  return (
    <div className="min-h-screen pt-20 pb-10 px-4">
      <div className="scanline" />
      <Navbar activeView={view} setView={setView} />
      
      <main className="max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              {/* Hero */}
              <div className="relative h-[400px] rounded-2xl overflow-hidden group">
                <img 
                  src="https://picsum.photos/seed/tacticalbackground/1920/1080" 
                  className="w-full h-full object-cover brightness-50 group-hover:scale-105 transition-transform duration-1000"
                  alt="Hero"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 flex flex-col justify-center items-center text-center p-8 bg-gradient-to-t from-tactical-black to-transparent">
                  <motion.h1 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-5xl md:text-7xl font-black italic tracking-tighter mb-4"
                  >
                    DEPLOY OPERATIONAL <br/>EXCELLENCE
                  </motion.h1>
                  <p className="text-slate-400 max-w-xl mx-auto mb-8 font-mono text-sm">
                    Premium electric gel blasters designed for high-intensity simulation and training.
                  </p>
                  <button 
                    onClick={() => setView('products')}
                    className="tactical-button-primary"
                  >
                    EXPLORE ARSENAL
                  </button>
                </div>
              </div>

              {/* Featured Grid */}
              <section>
                <div className="flex items-end justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-bold uppercase tracking-widest text-tactical-green-light">Featured Gear</h2>
                    <p className="text-slate-500 text-xs font-mono">Current operational inventory</p>
                  </div>
                  <button onClick={() => setView('products')} className="text-tactical-green hover:underline flex items-center gap-1 font-bold text-sm">
                    VIEW ALL <ChevronRight size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {PRODUCTS.slice(0, 3).map(product => (
                    <ProductCard 
                      key={product.id} 
                      product={product} 
                      onDetail={() => setSelectedProduct(product)} 
                    />
                  ))}
                </div>
              </section>
            </motion.div>
          )}

          {view === 'products' && (
            <motion.div 
               key="products"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               className="space-y-8"
            >
              <div className="border-l-4 border-tactical-green pl-6 py-2">
                <h1 className="text-4xl font-black uppercase tracking-tighter italic">Operational Arsenal</h1>
                <p className="text-slate-500 font-mono text-xs">Awaiting deployment selection</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {PRODUCTS.map(product => (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    onDetail={() => setSelectedProduct(product)} 
                  />
                ))}
              </div>
            </motion.div>
          )}

          {view === 'how-to-buy' && (
             <motion.div key="how" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto space-y-12">
               <div className="text-center">
                 <h1 className="text-4xl font-black italic tracking-tighter mb-4">HOW TO ACQUIRE GEAR</h1>
                 <p className="text-slate-400 font-mono">Secure your equipment through our standard protocols</p>
               </div>

               <div className="grid gap-6">
                 {[
                   { step: '01', title: 'เลือกยุทโธปกรณ์', desc: 'เลือกสินค้าที่ต้องการจากคลังแสงของเรา' },
                   { step: '02', title: 'เลือกวิธีจัดซื้อ', desc: 'จ่ายเต็มยอดเพื่อรับสินค้าทันที หรือออมเพื่อสะสมเป้าหมาย' },
                   { step: '03', title: 'ยืนยันการรับรอง', desc: 'เมื่อยอดครบ ทีมงานจะจัดเตรียมการส่งภายใน 24 ชม.' }
                 ].map(item => (
                   <div key={item.step} className="tactical-card p-6 flex gap-6 items-start">
                     <span className="text-5xl font-black text-tactical-green/20 italic">{item.step}</span>
                     <div>
                       <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                       <p className="text-slate-400">{item.desc}</p>
                     </div>
                   </div>
                 ))}
               </div>
             </motion.div>
          )}

          {view === 'profile' && (
            <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
              <div className="flex items-center gap-6 p-8 tactical-card bg-gradient-to-r from-tactical-green/10 to-transparent">
                <div className="w-20 h-20 bg-tactical-gray border-2 border-tactical-green flex items-center justify-center rounded-full">
                  <User size={40} className="text-tactical-green" />
                </div>
                <div>
                  <h1 className="text-3xl font-black italic tracking-tighter uppercase">Operator Profile</h1>
                  <p className="text-slate-500 font-mono text-xs">ID: OPS-82931-ALPHA | STATUS: ACTIVE</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Active Savings */}
                <section className="space-y-6">
                   <div className="flex items-center gap-2 text-tactical-green-light">
                     <TrendingUp size={20} />
                     <h2 className="font-bold uppercase tracking-widest">Active Savings Goals</h2>
                   </div>
                   
                   {savings.filter(s => s.status === OrderStatus.SAVING).length === 0 ? (
                     <div className="tactical-card p-10 text-center opacity-50">
                       <Target className="mx-auto mb-4 opacity-50" size={40} />
                       <p className="font-mono text-sm">No active savings detected. <br/> Deploy to arsenal to begin.</p>
                     </div>
                   ) : (
                     <div className="space-y-4">
                       {savings.filter(s => s.status === OrderStatus.SAVING).map(goal => {
                         const product = PRODUCTS.find(p => p.id === goal.productId);
                         const progress = (goal.currentAmount / goal.targetAmount) * 100;
                         return (
                           <div key={goal.id} className="tactical-card p-6 space-y-4">
                             <div className="flex justify-between items-start">
                               <div className="flex gap-4">
                                 <img src={product?.imageUrl} className="w-16 h-16 object-cover rounded border border-tactical-steel/50" alt="" referrerPolicy="no-referrer" />
                                 <div>
                                   <h3 className="font-bold">{product?.name}</h3>
                                   <p className="text-xs text-slate-500 font-mono">GOAL: {goal.targetAmount.toLocaleString()} THB</p>
                                 </div>
                               </div>
                               <div className="text-right">
                                 <p className="text-2xl font-black italic">{Math.round(progress)}%</p>
                               </div>
                             </div>

                             {/* Progress Bar */}
                             <div className="h-4 bg-tactical-black rounded-full overflow-hidden border border-tactical-steel/30">
                               <motion.div 
                                 initial={{ width: 0 }}
                                 animate={{ width: `${progress}%` }}
                                 className="h-full bg-gradient-to-r from-tactical-green to-tactical-green-light"
                               />
                             </div>
                             
                             <div className="flex justify-between text-xs font-mono">
                               <span>ออมแล้ว {goal.currentAmount.toLocaleString()} / {goal.targetAmount.toLocaleString()}</span>
                               <span className="text-tactical-green-light">เหลืออีก {(goal.targetAmount - goal.currentAmount).toLocaleString()} บาท</span>
                             </div>

                             <div className="flex gap-2">
                               <input 
                                 type="number"
                                 placeholder="จำนวนเงินที่ต้องการออม..."
                                 className="bg-tactical-black border-2 border-tactical-steel/30 rounded px-4 py-2 flex-1 outline-none focus:border-tactical-green transition-colors font-mono"
                                 value={savingAmount}
                                 onChange={(e) => setSavingAmount(e.target.value)}
                               />
                               <button 
                                 onClick={() => handleAddSaving(goal.id, Number(savingAmount))}
                                 className="tactical-button-primary px-4"
                               >
                                 <Plus />
                               </button>
                             </div>
                           </div>
                         );
                       })}
                     </div>
                   )}
                </section>

                {/* Orders / History */}
                <section className="space-y-6">
                   <div className="flex items-center gap-2 text-tactical-green-light">
                     <Package size={20} />
                     <h2 className="font-bold uppercase tracking-widest">Order History</h2>
                   </div>
                   
                   {orders.length === 0 ? (
                     <div className="tactical-card p-10 text-center opacity-50">
                        <ShoppingBag className="mx-auto mb-4 opacity-50" size={40} />
                        <p className="font-mono text-sm">Deployment history empty.</p>
                     </div>
                   ) : (
                     <div className="space-y-3">
                       {orders.slice().sort((a, b) => b.date - a.date).map(order => {
                         const product = PRODUCTS.find(p => p.id === order.productId);
                         return (
                           <div key={order.id} className="tactical-card p-4 flex justify-between items-center bg-tactical-gray/50 border-tactical-steel/20 hover:border-tactical-green transition-colors">
                             <div className="flex gap-3 items-center">
                               <div className="p-2 bg-tactical-green/10 rounded text-tactical-green">
                                 <CheckCircle2 size={20} />
                               </div>
                               <div>
                                 <h4 className="font-bold text-sm tracking-tight">{product?.name}</h4>
                                 <p className="text-[10px] text-slate-500 font-mono">
                                   {new Date(order.date).toLocaleDateString()} | {order.paymentType}
                                 </p>
                               </div>
                             </div>
                             <div className="text-right">
                               <p className="text-xs font-black uppercase text-tactical-green-light">ชำระแล้ว รอจัดส่ง</p>
                               <p className="text-xs font-mono opacity-50 leading-none">ID: {order.id.toUpperCase()}</p>
                             </div>
                           </div>
                         );
                       })}
                     </div>
                   )}
                </section>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="absolute inset-0 bg-tactical-black/90 backdrop-blur-md"
            />
            <motion.div 
               initial={{ scale: 0.9, opacity: 0, y: 50 }}
               animate={{ scale: 1, opacity: 1, y: 0 }}
               exit={{ scale: 0.9, opacity: 0, y: 50 }}
               className="relative w-full max-w-4xl tactical-card bg-tactical-black border-2 border-tactical-steel/50 overflow-hidden"
            >
               <button 
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 z-10 p-2 bg-tactical-black/50 hover:bg-tactical-green rounded-full transition-colors"
               >
                 <X size={20} />
               </button>

               <div className="flex flex-col md:flex-row">
                 <div className="md:w-1/2 h-64 md:h-auto">
                    <img src={selectedProduct.imageUrl} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
                 </div>
                 <div className="md:w-1/2 p-8 space-y-6">
                   <div className="space-y-1">
                     <span className="text-tactical-green font-mono text-xs font-bold uppercase tracking-widest">{selectedProduct.category}</span>
                     <h2 className="text-3xl font-black italic tracking-tighter uppercase">{selectedProduct.name}</h2>
                   </div>
                   
                   <p className="text-slate-400 text-sm leading-relaxed font-medium">
                     {selectedProduct.description}
                   </p>

                   <div className="p-4 bg-tactical-gray border-l-4 border-tactical-green">
                     <span className="text-xs font-mono text-slate-500 block uppercase">Operational Investment</span>
                     <span className="text-3xl font-black italic">{selectedProduct.price.toLocaleString()} THB</span>
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                     <button 
                       onClick={() => handlePayFull(selectedProduct)}
                       className="tactical-button-primary py-4 flex flex-col items-center gap-1 group"
                     >
                       <ShoppingBag className="group-hover:scale-110 transition-transform" />
                       <span className="text-[10px]">PAY FULL</span>
                     </button>
                     <button 
                       onClick={() => handleStartSavings(selectedProduct)}
                       className="tactical-button-outline py-4 flex flex-col items-center gap-1 group"
                     >
                       <Target className="group-hover:scale-110 transition-transform" />
                       <span className="text-[10px]">START SAVING</span>
                     </button>
                   </div>

                   <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-[10px] font-mono">
                     <AlertTriangle size={14} />
                     <span>WARNING: READ LOCAL REGULATIONS BEFORE DEPLOYMENT</span>
                   </div>
                 </div>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {notification && <Notification message={notification} onClose={() => setNotification(null)} />}
      </AnimatePresence>
    </div>
  );
}

const ProductCard = ({ product, onDetail }: { product: Product; onDetail: () => void }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="tactical-card group cursor-pointer"
    onClick={onDetail}
  >
    <div className="relative h-48 overflow-hidden">
      <div className="absolute top-3 left-3 z-10 px-2 py-1 bg-tactical-black/80 backdrop-blur text-[10px] font-bold tracking-widest border border-tactical-steel/30">
        {product.category.toUpperCase()}
      </div>
      <img 
        src={product.imageUrl} 
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 grayscale-[0.3] group-hover:grayscale-0" 
        alt={product.name}
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-tactical-black via-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
        <span className="text-white text-xs font-bold uppercase tracking-widest">DEPLOY DETAILS</span>
      </div>
    </div>
    <div className="p-5 space-y-4">
      <div>
        <h3 className="font-bold text-lg leading-tight mb-1 group-hover:text-tactical-green transition-colors">{product.name}</h3>
        <p className="text-xl font-black italic tracking-tighter">{product.price.toLocaleString()} THB</p>
      </div>
      <button 
        onClick={(e) => {
          e.stopPropagation();
          onDetail();
        }}
        className="tactical-button-outline w-full py-2 flex items-center justify-center gap-2 group/btn"
      >
        <span>ดูรายละเอียด</span>
        <ChevronRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
      </button>
    </div>
  </motion.div>
);

