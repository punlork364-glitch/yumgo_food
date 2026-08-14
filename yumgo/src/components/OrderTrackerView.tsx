import React from 'react';
import { Package, Clock, CheckCircle2, Truck, CookingPot, MapPin } from 'lucide-react';
import { Order } from '../types';

interface OrderTrackerViewProps {
  orders: Order[];
  onGoToMenu: () => void;
}

export const OrderTrackerView: React.FC<OrderTrackerViewProps> = ({
  orders,
  onGoToMenu,
}) => {
  return (
    <div className="max-w-4xl 3xl:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#A81B1E] tracking-wider uppercase font-display italic">
          LIVE ORDER STATUS
        </h1>
        <p className="text-zinc-500 text-xs sm:text-sm">
          Track your real-time breakfast orders and delivery status.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-zinc-100 shadow-sm space-y-4">
          <Package size={56} className="mx-auto text-zinc-300 stroke-[1.2]" />
          <h3 className="text-base sm:text-lg font-bold text-zinc-800">No active orders placed yet</h3>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            Place an order from our breakfast menu to track your meal preparation live!
          </p>
          <button
            onClick={onGoToMenu}
            className="bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold px-6 min-h-[44px] rounded-xl shadow-md transition-all cursor-pointer inline-flex items-center justify-center"
          >
            Order Breakfast Now
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-zinc-100 shadow-md space-y-6"
            >
              {/* Top Row: Order ID & Date */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-100">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                    Order Reference
                  </span>
                  <span className="font-mono font-bold text-lg text-zinc-900">
                    #{order.id}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-zinc-400 block">{order.date}</span>
                  <span className="text-xs font-bold text-[#B91C1C]">
                    Total: ${order.total.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Progress Steps */}
              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="space-y-1">
                  <div className="w-8 h-8 rounded-full bg-[#B91C1C] text-white flex items-center justify-center mx-auto shadow-sm">
                    <CheckCircle2 size={16} />
                  </div>
                  <span className="font-bold text-zinc-800 block text-[11px]">Received</span>
                  <span className="text-[10px] text-emerald-600 font-medium">Completed</span>
                </div>

                <div className="space-y-1">
                  <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center mx-auto shadow-sm animate-pulse">
                    <CookingPot size={16} />
                  </div>
                  <span className="font-bold text-zinc-800 block text-[11px]">Preparing</span>
                  <span className="text-[10px] text-amber-600 font-medium">In Kitchen</span>
                </div>

                <div className="space-y-1 opacity-60">
                  <div className="w-8 h-8 rounded-full bg-zinc-200 text-zinc-600 flex items-center justify-center mx-auto">
                    <Truck size={16} />
                  </div>
                  <span className="font-bold text-zinc-700 block text-[11px]">On the way</span>
                  <span className="text-[10px] text-zinc-400">Est 15m</span>
                </div>

                <div className="space-y-1 opacity-60">
                  <div className="w-8 h-8 rounded-full bg-zinc-200 text-zinc-600 flex items-center justify-center mx-auto">
                    <MapPin size={16} />
                  </div>
                  <span className="font-bold text-zinc-700 block text-[11px]">Delivered</span>
                  <span className="text-[10px] text-zinc-400">Pending</span>
                </div>
              </div>

              {/* Itemized List */}
              <div className="bg-zinc-50 p-4 rounded-2xl space-y-2">
                <span className="text-[11px] font-bold uppercase text-zinc-400 tracking-wider block">
                  Items Ordered
                </span>
                <div className="divide-y divide-zinc-200/60">
                  {order.items.map((item) => (
                    <div key={item.id} className="py-2 flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-3">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <span className="font-bold text-zinc-900">
                            {item.quantity}x {item.name}
                          </span>
                          {item.selectedOptions && item.selectedOptions.length > 0 && (
                            <p className="text-[10px] text-zinc-400">
                              {item.selectedOptions.join(', ')}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="font-semibold text-zinc-700">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery Address */}
              <div className="text-xs text-zinc-500 flex items-center space-x-2">
                <MapPin size={14} className="text-[#B91C1C]" />
                <span>Delivering to: <strong className="text-zinc-800">{order.address}</strong></span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
