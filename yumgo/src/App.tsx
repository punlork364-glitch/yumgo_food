import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { CategoryTabs } from './components/CategoryTabs';
import { FoodCard } from './components/FoodCard';
import { FoodDetailModal } from './components/FoodDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { SearchModal } from './components/SearchModal';
import { AuthModal } from './components/AuthModal';
import { HomeView } from './components/HomeView';
import { ServicesView } from './components/ServicesView';
import { CampaignsView } from './components/CampaignsView';
import { OrderTrackerView } from './components/OrderTrackerView';
import { PaymentAdminDashboard } from './components/payment/PaymentAdminDashboard';
import { CheckoutPaymentModal } from './components/payment/CheckoutPaymentModal';
import { InvoiceModal } from './components/payment/InvoiceModal';
import { RefundManagerModal } from './components/payment/RefundManagerModal';
import { WebhookSimulatorModal } from './components/payment/WebhookSimulatorModal';
import { DatabaseApiDocsModal } from './components/payment/DatabaseApiDocsModal';
import { PaymentReturnPage } from './components/payment/PaymentReturnPage';
import { Footer } from './components/Footer';

import { MENU_ITEMS } from './data/menuData';
import { MOCK_PAYMENTS, MOCK_REFUNDS, MOCK_WEBHOOKS } from './data/paymentMockData';
import { FoodItem, CartItem, CategoryId, Order, UserProfile } from './types';
import { PaymentRecord, RefundRecord, WebhookEvent } from './types/payment';
import { CheckCircle2 } from 'lucide-react';
import { apiGet } from './api/client';

export default function App() {
  // Navigation & View state
  const [activeTab, setActiveTab] = useState<string>('menu'); // 'menu' matches screenshot directly
  const [activeCategory, setActiveCategory] = useState<CategoryId>('breakfast');
  const [paymentReturnOrderId, setPaymentReturnOrderId] = useState<string | null>(null);

  // Menu items — loaded live from the backend, falls back to static seed on failure
  const [menuItems, setMenuItems] = useState<FoodItem[]>(MENU_ITEMS);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment_return') === 'true' && params.get('order_id')) {
      setPaymentReturnOrderId(params.get('order_id'));
      setActiveTab('payment_return');
      // Clean query string
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  useEffect(() => {
    apiGet('/menu-items/')
      .then((raw: any[]) => {
        const mapped: FoodItem[] = raw.map((item) => ({
          id: item.id,
          name: item.name,
          category: item.category_id as CategoryId, // will be overridden by slug below
          prepTime: item.prep_time_minutes ? `${item.prep_time_minutes} min` : '10 min',
          description: item.description ?? '',
          price: item.price_cents / 100,
          image: item.image_url ?? '',
          isPopular: item.is_popular ?? false,
          calories: item.calories,
          dietary: item.dietary ?? [],
          options: (item.options ?? []).map((o: any) => ({
            name: o.name,
            price: o.price_cents / 100,
          })),
        }));

        // Resolve category slugs via a second call to /categories/
        apiGet('/categories/').then((cats: any[]) => {
          const idToSlug: Record<string, CategoryId> = {};
          for (const c of cats) idToSlug[c.id] = c.slug as CategoryId;
          setMenuItems(mapped.map(m => ({ ...m, category: idToSlug[m.category] ?? m.category })));
        }).catch(() => setMenuItems(mapped));
      })
      .catch(() => {
        // API unavailable — keep the static fallback already in state
      });
  }, []);

  // Favorites & Cart state
  const [favorites, setFavorites] = useState<string[]>(['b1', 'b4', 'b7']);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // Payment Module State
  const [payments, setPayments] = useState<PaymentRecord[]>(MOCK_PAYMENTS);
  const [refunds, setRefunds] = useState<RefundRecord[]>(MOCK_REFUNDS);
  const [webhooks, setWebhooks] = useState<WebhookEvent[]>(MOCK_WEBHOOKS);

  // Modals state
  const [selectedFoodItem, setSelectedFoodItem] = useState<FoodItem | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Payment Gateway Modals
  const [checkoutGatewayDetails, setCheckoutGatewayDetails] = useState<{
    isOpen: boolean;
    subtotal: number;
    deliveryFee: number;
    tax: number;
    discountAmount: number;
    total: number;
    address: string;
  }>({
    isOpen: false,
    subtotal: 0,
    deliveryFee: 0,
    tax: 0,
    discountAmount: 0,
    total: 0,
    address: '',
  });

  const [selectedInvoicePayment, setSelectedInvoicePayment] = useState<PaymentRecord | null>(null);
  const [selectedRefundPayment, setSelectedRefundPayment] = useState<PaymentRecord | null>(null);
  const [isWebhookSimOpen, setIsWebhookSimOpen] = useState(false);
  const [isApiDocsOpen, setIsApiDocsOpen] = useState(false);

  // User state
  const [user, setUser] = useState<UserProfile | null>({
    name: 'Alex Morgan',
    email: 'alex@example.com',
    phone: '+1 (555) 234-5678',
    address: '124 Fresh Street, Gourmet City',
    savedFavorites: ['b1', 'b4'],
  });

  // Notification Toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  // Toggle favorite
  const handleToggleFavorite = (id: string) => {
    if (favorites.includes(id)) {
      setFavorites(favorites.filter((favId) => favId !== id));
      showToast('Removed from favorites');
    } else {
      setFavorites([...favorites, id]);
      showToast('Added to favorites!');
    }
  };

  // Add item to cart simple
  const handleAddToCart = (item: FoodItem) => {
    const existingIndex = cart.findIndex(
      (ci) => ci.foodId === item.id && (!ci.selectedOptions || ci.selectedOptions.length === 0)
    );

    if (existingIndex > -1) {
      const newCart = [...cart];
      newCart[existingIndex].quantity += 1;
      setCart(newCart);
    } else {
      const newCartItem: CartItem = {
        id: 'cart-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5),
        foodId: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: 1,
      };
      setCart([...cart, newCartItem]);
    }

    showToast(`Added ${item.name} to cart!`);
  };

  // Add item with options from detail modal
  const handleAddToCartWithOptions = (
    item: FoodItem,
    quantity: number,
    selectedOptions: string[],
    instructions: string
  ) => {
    const optionExtra = (item.options || [])
      .filter((o) => selectedOptions.includes(o.name))
      .reduce((sum, o) => sum + o.price, 0);

    const unitPrice = item.price + optionExtra;

    const newCartItem: CartItem = {
      id: 'cart-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5),
      foodId: item.id,
      name: item.name,
      price: unitPrice,
      image: item.image,
      quantity,
      selectedOptions,
      specialInstructions: instructions,
    };

    setCart([...cart, newCartItem]);
    showToast(`Added ${quantity}x ${item.name} to cart!`);
  };

  // Update Cart Qty
  const handleUpdateQuantity = (cartId: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveCartItem(cartId);
      return;
    }
    setCart(
      cart.map((item) =>
        item.id === cartId ? { ...item, quantity: newQty } : item
      )
    );
  };

  // Remove Cart Item
  const handleRemoveCartItem = (cartId: string) => {
    setCart(cart.filter((item) => item.id !== cartId));
  };

  // Open Checkout Gateway Modal from Cart Drawer
  const handleOpenPaymentGateway = (details: {
    subtotal: number;
    deliveryFee: number;
    tax: number;
    discountAmount: number;
    total: number;
    address: string;
  }) => {
    setIsCartOpen(false);
    setCheckoutGatewayDetails({
      isOpen: true,
      ...details,
    });
  };

  // Handle successful payment from Checkout Gateway Modal
  const handlePaymentCompleted = (newOrder: Order, newPaymentRecord: PaymentRecord) => {
    setOrders([newOrder, ...orders]);
    setPayments([newPaymentRecord, ...payments]);
    setCart([]);
    setCheckoutGatewayDetails((prev) => ({ ...prev, isOpen: false }));
    setSelectedInvoicePayment(newPaymentRecord);
    setActiveTab('order');
    showToast(`Payment Verified & Order #${newOrder.id} Placed!`);
  };

  const handleRealPaymentSuccess = async (data: any) => {
    if (paymentReturnOrderId) {
      try {
        const response = await apiGet(`/orders/${paymentReturnOrderId}`);
        const orderData = response.data;
        
        // Map backend order to storefront Order structure
        const mappedOrder: Order = {
          id: orderData.id,
          date: new Date(orderData.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          items: orderData.items.map((it: any) => {
            const originalMenuItem = menuItems.find(m => m.id === it.menu_item_id);
            return {
              id: it.id,
              foodId: it.menu_item_id,
              name: it.menu_item_name || originalMenuItem?.name || 'Menu Item',
              price: it.unit_price_cents / 100,
              image: originalMenuItem?.image || '',
              quantity: it.quantity,
              selectedOptions: it.options && it.options.options_detail ? it.options.options_detail.map((o: any) => o.name) : []
            };
          }),
          subtotal: orderData.subtotal_cents / 100,
          deliveryFee: 1.99,
          tax: orderData.tax_cents / 100,
          total: orderData.total_cents / 100,
          status: 'Received',
          address: typeof orderData.shipping_address === 'string' 
            ? orderData.shipping_address 
            : orderData.shipping_address?.address || '124 Fresh Street'
        };
        
        setOrders(prev => [mappedOrder, ...prev]);
        setCart([]); // Clear cart
      } catch (err) {
        console.error('Failed to load real order details:', err);
      }
    }
    
    setActiveTab('order');
    setPaymentReturnOrderId(null);
  };

  // Handle Refund Process
  const handleProcessRefund = (newRefund: RefundRecord, newStatus: 'Refunded' | 'Partially Refunded') => {
    setRefunds([newRefund, ...refunds]);
    setPayments(
      payments.map((p) =>
        p.id === newRefund.paymentId ? { ...p, status: newStatus } : p
      )
    );
    showToast(`Refund of $${newRefund.amountUsd.toFixed(2)} processed!`);
  };

  // Handle Webhook Event Trigger
  const handleTriggerWebhook = (
    event: WebhookEvent,
    updatedPaymentStatus?: { paymentId: string; newStatus: PaymentRecord['status'] }
  ) => {
    setWebhooks([event, ...webhooks]);
    if (updatedPaymentStatus) {
      setPayments(
        payments.map((p) =>
          p.id === updatedPaymentStatus.paymentId
            ? { ...p, status: updatedPaymentStatus.newStatus }
            : p
        )
      );
    }
    showToast(`Webhook event '${event.eventType}' received!`);
  };

  // Filter items by active category — reads from live API state
  const filteredMenuItems = menuItems.filter(
    (item) => item.category === activeCategory
  );

  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-zinc-800 font-sans antialiased">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-[#111111] text-white text-xs font-semibold px-4 py-3 rounded-2xl shadow-2xl border border-zinc-700 flex items-center space-x-2 animate-slide-left">
          <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        user={user}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-16">
        {activeTab === 'menu' && (
          <div className="animate-fade-in">
            {/* Category Selector Tabs & Large Header */}
            <CategoryTabs
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
            />

            {/* Food Grid */}
            <section className="max-w-7xl 3xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 3xl:grid-cols-5 gap-4 sm:gap-6 lg:gap-8">
                {filteredMenuItems.map((item) => (
                  <FoodCard
                    key={item.id}
                    item={item}
                    isFavorite={favorites.includes(item.id)}
                    onToggleFavorite={handleToggleFavorite}
                    onAddToCart={handleAddToCart}
                    onSelectCard={setSelectedFoodItem}
                  />
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'home' && (
          <HomeView
            onGoToMenu={() => setActiveTab('menu')}
            onAddToCart={handleAddToCart}
            onSelectFood={setSelectedFoodItem}
            menuItems={menuItems}
          />
        )}

        {activeTab === 'services' && <ServicesView />}

        {activeTab === 'campaigns' && <CampaignsView />}

        {activeTab === 'order' && (
          <OrderTrackerView
            orders={orders}
            onGoToMenu={() => setActiveTab('menu')}
          />
        )}

        {activeTab === 'payment_admin' && (
          <PaymentAdminDashboard
            payments={payments}
            refunds={refunds}
            webhooks={webhooks}
            onViewInvoice={(payment) => setSelectedInvoicePayment(payment)}
            onInitiateRefund={(payment) => setSelectedRefundPayment(payment)}
            onOpenWebhookSimulator={() => setIsWebhookSimOpen(true)}
            onOpenApiDocs={() => setIsApiDocsOpen(true)}
          />
        )}

        {activeTab === 'payment_return' && paymentReturnOrderId && (
          <PaymentReturnPage
            orderId={paymentReturnOrderId}
            onSuccess={handleRealPaymentSuccess}
            onGoToMenu={() => {
              setActiveTab('menu');
              setPaymentReturnOrderId(null);
            }}
          />
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Modals & Slide-over Drawers */}
      <FoodDetailModal
        item={selectedFoodItem}
        onClose={() => setSelectedFoodItem(null)}
        onAddToCartWithOptions={handleAddToCartWithOptions}
        isFavorite={selectedFoodItem ? favorites.includes(selectedFoodItem.id) : false}
        onToggleFavorite={handleToggleFavorite}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        onPlaceOrder={() => {}}
        onOpenPaymentGateway={handleOpenPaymentGateway}
      />

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectFood={setSelectedFoodItem}
        onAddToCart={handleAddToCart}
        menuItems={menuItems}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        user={user}
        onSaveUser={setUser}
        onLogout={() => {
          setUser(null);
          setIsAuthOpen(false);
          showToast('Signed out successfully');
        }}
      />

      {/* Payment Gateway Feature Modals */}
      <CheckoutPaymentModal
        isOpen={checkoutGatewayDetails.isOpen}
        onClose={() => setCheckoutGatewayDetails((prev) => ({ ...prev, isOpen: false }))}
        cartItems={cart}
        subtotal={checkoutGatewayDetails.subtotal}
        deliveryFee={checkoutGatewayDetails.deliveryFee}
        tax={checkoutGatewayDetails.tax}
        discountAmount={checkoutGatewayDetails.discountAmount}
        totalUsd={checkoutGatewayDetails.total}
        onPaymentCompleted={handlePaymentCompleted}
        customerAddress={checkoutGatewayDetails.address || user?.address || '124 Fresh Street'}
      />

      <InvoiceModal
        payment={selectedInvoicePayment}
        isOpen={!!selectedInvoicePayment}
        onClose={() => setSelectedInvoicePayment(null)}
      />

      <RefundManagerModal
        payment={selectedRefundPayment}
        isOpen={!!selectedRefundPayment}
        onClose={() => setSelectedRefundPayment(null)}
        onProcessRefund={handleProcessRefund}
      />

      <WebhookSimulatorModal
        isOpen={isWebhookSimOpen}
        onClose={() => setIsWebhookSimOpen(false)}
        payments={payments}
        webhooks={webhooks}
        onTriggerWebhook={handleTriggerWebhook}
      />

      <DatabaseApiDocsModal
        isOpen={isApiDocsOpen}
        onClose={() => setIsApiDocsOpen(false)}
      />
    </div>
  );
}
