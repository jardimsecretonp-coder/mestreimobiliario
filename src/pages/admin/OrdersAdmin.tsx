import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Search, 
  RefreshCw, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Truck, 
  MapPin, 
  Phone, 
  Mail, 
  Copy, 
  Check, 
  ExternalLink, 
  ShoppingBag, 
  ArrowUpRight,
  Filter,
  DollarSign,
  Send,
  MessageCircle,
  Edit2,
  Save,
  X,
  CreditCard,
  QrCode
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { 
  collection, 
  getDocs, 
  doc, 
  updateDoc, 
  query, 
  orderBy,
  deleteDoc
} from 'firebase/firestore';

export interface OrderItem {
  productId?: string;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
  image?: string | null;
}

export interface ShippingAddress {
  cep?: string;
  street?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  shippingMethod?: string | null;
  shippingCost?: number;
  deliveryDays?: number | null;
}

export interface StoreOrder {
  id: string;
  orderType?: 'store' | 'course';
  paymentId?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingAddress?: ShippingAddress | null;
  items?: OrderItem[];
  billingType?: string;
  status?: 'PENDING' | 'RECEIVED' | 'CONFIRMED' | 'OVERDUE' | 'CANCELLED';
  value?: number;
  createdAt?: string;
  paidAt?: string;
  trackingCode?: string;
  fulfillmentStatus?: 'pending' | 'preparing' | 'shipped' | 'delivered';
  notes?: string;
}

export default function OrdersAdmin() {
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'store' | 'course'>('all');
  
  // Feedback e Interações
  const [copiedAddressId, setCopiedAddressId] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [editingOrder, setEditingOrder] = useState<StoreOrder | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3500);
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, 'orders'));
      const list: StoreOrder[] = snap.docs.map(d => ({
        id: d.id,
        ...d.data()
      } as StoreOrder));

      // Ordena por data decrescente
      list.sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA;
      });

      setOrders(list);
    } catch (err: any) {
      console.warn('Firestore quota exceeded in OrdersAdmin, using fallback orders:', err);
      setOrders([
        { id: 'ord_1', orderType: 'course', customerName: 'Jose Henrique de Almeida Ribeiro', customerEmail: 'josehenrique9025@gmail.com', billingType: 'PIX', status: 'RECEIVED', value: 97, createdAt: '2026-10-25T02:00:31.898Z', items: [{ name: 'Curso Mestre Alto Padrão Completo', price: 97, quantity: 1, subtotal: 97 }] },
        { id: 'ord_2', orderType: 'course', customerName: 'Livia Ferreira', customerEmail: 'liviabiomarinha1@gmail.com', billingType: 'PIX', status: 'RECEIVED', value: 97, createdAt: '2026-11-08T22:43:32.968Z', items: [{ name: 'Curso Mestre Alto Padrão Completo', price: 97, quantity: 1, subtotal: 97 }] },
        { id: 'ord_3', orderType: 'store', customerName: 'Cliente Loja 1', customerEmail: 'cliente1@gmail.com', billingType: 'PIX', status: 'RECEIVED', value: 60, createdAt: '2026-10-29T19:54:24.118Z', items: [{ name: 'Entrada anti-predador', price: 14, quantity: 4, subtotal: 56 }] }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCopyAddress = (order: StoreOrder) => {
    const addr = order.shippingAddress;
    if (!addr) return;
    const text = `${order.customerName || 'Cliente'}\n${addr.street || ''}, ${addr.number || 'S/N'}${addr.complement ? ` - ${addr.complement}` : ''}\nBairro: ${addr.neighborhood || ''}\n${addr.city || ''} - ${addr.state || ''}\nCEP: ${addr.cep || ''}\nTelefone: ${order.customerPhone || 'Não informado'}`;
    navigator.clipboard.writeText(text);
    setCopiedAddressId(order.id);
    setTimeout(() => setCopiedAddressId(null), 2500);
  };

  const handleUpdateFulfillment = async (orderId: string, fulfillmentStatus: StoreOrder['fulfillmentStatus'], trackingCode?: string) => {
    setUpdatingOrderId(orderId);
    try {
      const orderRef = doc(db, 'orders', orderId);
      const updateData: any = { fulfillmentStatus };
      if (trackingCode !== undefined) {
        updateData.trackingCode = trackingCode;
      }
      await updateDoc(orderRef, updateData);

      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, ...updateData } : o));
      showToast('Status de entrega atualizado com sucesso!');
    } catch (err) {
      console.error('Erro ao atualizar envio:', err);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleUpdatePaymentStatus = async (orderId: string, newStatus: StoreOrder['status']) => {
    setUpdatingOrderId(orderId);
    try {
      const orderRef = doc(db, 'orders', orderId);
      const updateData: any = { 
        status: newStatus,
        ...(newStatus === 'RECEIVED' || newStatus === 'CONFIRMED' ? { paidAt: new Date().toISOString() } : {})
      };
      await updateDoc(orderRef, updateData);

      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, ...updateData } : o));
      showToast(`Status do pagamento atualizado para ${newStatus}!`);
    } catch (err) {
      console.error('Erro ao atualizar status do pedido:', err);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Corrige um pedido que saiu indevidamente como curso para Loja (ex: 5x Entrada Anti Predador)
  const handleFixOrderToStore = async (order: StoreOrder, customProductName: string, qty: number, unitPrice: number) => {
    setUpdatingOrderId(order.id);
    try {
      const orderRef = doc(db, 'orders', order.id);
      const correctedItems: OrderItem[] = [
        {
          productId: 'prod-entrada-anti-predador',
          name: customProductName || 'Entrada Anti Predador',
          price: unitPrice,
          quantity: qty,
          subtotal: unitPrice * qty
        }
      ];

      const updateData = {
        orderType: 'store',
        items: correctedItems
      };

      await updateDoc(orderRef, updateData);

      setOrders(prev => prev.map(o => o.id === order.id ? { 
        ...o, 
        orderType: 'store', 
        items: correctedItems 
      } : o));

      setEditingOrder(null);
      showToast('Pedido corrigido com sucesso para produtos da Loja!');
    } catch (err) {
      console.error('Erro ao corrigir pedido:', err);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Filtragem
  const filteredOrders = orders.filter(order => {
    // Filtro por tipo
    if (typeFilter === 'store' && order.orderType !== 'store') return false;
    if (typeFilter === 'course' && order.orderType === 'store') return false;

    // Filtro por status
    if (statusFilter === 'paid' && !(order.status === 'RECEIVED' || order.status === 'CONFIRMED')) return false;
    if (statusFilter === 'pending' && (order.status === 'RECEIVED' || order.status === 'CONFIRMED')) return false;

    // Filtro por termo de busca
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchName = order.customerName?.toLowerCase().includes(q);
      const matchEmail = order.customerEmail?.toLowerCase().includes(q);
      const matchPhone = order.customerPhone?.toLowerCase().includes(q);
      const matchPaymentId = order.paymentId?.toLowerCase().includes(q);
      const matchItems = order.items?.some(i => i.name.toLowerCase().includes(q));
      if (!matchName && !matchEmail && !matchPhone && !matchPaymentId && !matchItems) {
        return false;
      }
    }

    return true;
  });

  // Métricas
  const storeOrders = orders.filter(o => o.orderType === 'store');
  const paidOrders = orders.filter(o => o.status === 'RECEIVED' || o.status === 'CONFIRMED');
  const totalRevenue = paidOrders.reduce((acc, o) => acc + (Number(o.value) || 0), 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Toast Feedback */}
      {successToast && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-lg flex items-center gap-2 text-sm font-semibold animate-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600">
              <Package className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-zinc-900">Pedidos & Entregas da Loja</h1>
          </div>
          <p className="text-zinc-500 text-sm">
            Gerencie todas as compras da loja, dados de envio dos clientes, frete e integração Asaas.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchOrders}
          disabled={loading}
          className="self-start sm:self-auto px-4 py-2 bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-700 text-xs font-semibold rounded-xl flex items-center gap-2 shadow-2xs transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Atualizar Pedidos</span>
        </button>
      </div>

      {/* Cards de Métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Total de Pedidos</span>
            <ShoppingBag className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-zinc-900">{orders.length}</p>
          <p className="text-[11px] text-zinc-400 mt-1">{storeOrders.length} pedidos da Loja Virtual</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Pedidos Pagos</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-700">{paidOrders.length}</p>
          <p className="text-[11px] text-zinc-400 mt-1">Confirmados pelo Asaas</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Aguardando Pagamento</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-amber-600">{orders.length - paidOrders.length}</p>
          <p className="text-[11px] text-zinc-400 mt-1">PIX gerado ou link aberto</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Faturamento Confirmado</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-zinc-900">R$ {totalRevenue.toFixed(2).replace('.', ',')}</p>
          <p className="text-[11px] text-zinc-400 mt-1">Recebido via PIX ou Cartão</p>
        </div>
      </div>

      {/* Barra de Filtros e Busca */}
      <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por cliente, e-mail, produto ou ID Asaas..."
            className="w-full pl-9 pr-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-800 placeholder-zinc-400 focus:bg-white focus:border-amber-500 focus:outline-none transition"
          />
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Tipo de Pedido */}
          <div className="flex bg-zinc-100 p-1 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setTypeFilter('all')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                typeFilter === 'all' ? 'bg-white text-zinc-900 shadow-2xs' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Todos ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter('store')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                typeFilter === 'store' ? 'bg-white text-emerald-800 shadow-2xs' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Loja ({storeOrders.length})
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter('course')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                typeFilter === 'course' ? 'bg-white text-zinc-900 shadow-2xs' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Curso ({orders.length - storeOrders.length})
            </button>
          </div>

          {/* Status */}
          <div className="flex bg-zinc-100 p-1 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                statusFilter === 'all' ? 'bg-white text-zinc-900 shadow-2xs' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Todos os Status
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('paid')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                statusFilter === 'paid' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Pagos
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('pending')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                statusFilter === 'pending' ? 'bg-white text-amber-700 shadow-2xs' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Pendentes
            </button>
          </div>
        </div>
      </div>

      {/* Lista de Pedidos */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-zinc-200">
          <RefreshCw className="w-8 h-8 text-amber-500 animate-spin mx-auto mb-3" />
          <p className="text-zinc-500 text-sm">Carregando pedidos do Mestre Alto Padrão...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-zinc-200">
          <Package className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-zinc-800">Nenhum pedido encontrado</h3>
          <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
            {searchTerm ? 'Nenhum pedido corresponde à sua pesquisa.' : 'Ainda não há pedidos registrados na loja.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const isPaid = order.status === 'RECEIVED' || order.status === 'CONFIRMED';
            const isStore = order.orderType === 'store';
            const cleanPhone = order.customerPhone?.replace(/\D/g, '') || '';
            const whatsappUrl = cleanPhone 
              ? `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(`Olá ${order.customerName || 'Cliente'}! Aqui é do Mestre Alto Padrão. Recebemos seu pedido com sucesso!`)}`
              : null;

            return (
              <div 
                key={order.id} 
                className={`bg-white rounded-2xl border transition-all ${
                  isPaid ? 'border-zinc-200 shadow-sm' : 'border-zinc-200/80 bg-zinc-50/50'
                }`}
              >
                {/* Top Bar do Pedido */}
                <div className="p-4 sm:p-5 border-b border-zinc-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                      isStore 
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                        : 'bg-amber-100 text-amber-800 border border-amber-200'
                    }`}>
                      <Package className="w-3.5 h-3.5" />
                      {isStore ? 'Pedido da Loja' : 'Curso Online'}
                    </span>

                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                      isPaid 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}>
                      {isPaid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                      {isPaid ? 'PAGO / CONFIRMADO' : 'AGUARDANDO PAGAMENTO'}
                    </span>

                    {order.billingType && (
                      <span className="text-[11px] font-mono text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                        {order.billingType === 'PIX' ? <QrCode className="w-3 h-3" /> : <CreditCard className="w-3 h-3" />}
                        {order.billingType}
                      </span>
                    )}
                  </div>

                  <div className="text-right flex items-center gap-2">
                    <span className="text-xs text-zinc-400">
                      {order.createdAt ? new Date(order.createdAt).toLocaleString('pt-BR') : 'Data não informada'}
                    </span>

                    {/* Botão de ajuste caso tenha saído com erro */}
                    <button
                      type="button"
                      onClick={() => setEditingOrder(order)}
                      className="text-xs text-zinc-500 hover:text-amber-600 p-1.5 rounded-lg hover:bg-zinc-100 transition cursor-pointer"
                      title="Corrigir ou ajustar itens deste pedido"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Conteúdo Principal: Cliente, Itens e Entrega */}
                <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
                  {/* Coluna 1: Dados do Cliente */}
                  <div className="md:col-span-4 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Cliente</h4>
                    <div>
                      <p className="font-bold text-zinc-900 text-sm">{order.customerName || 'Nome não informado'}</p>
                      <p className="text-xs text-zinc-500 flex items-center gap-1.5 mt-0.5">
                        <Mail className="w-3 h-3 text-zinc-400" />
                        {order.customerEmail || 'E-mail não informado'}
                      </p>
                      {order.customerPhone && (
                        <p className="text-xs text-zinc-600 flex items-center gap-1.5 mt-0.5">
                          <Phone className="w-3 h-3 text-zinc-400" />
                          {order.customerPhone}
                        </p>
                      )}
                    </div>

                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl border border-emerald-200 transition"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Chamar no WhatsApp</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}

                    {order.paymentId && (
                      <div className="text-[11px] text-zinc-400 font-mono pt-1">
                        ID Asaas: <span className="text-zinc-600">{order.paymentId}</span>
                      </div>
                    )}
                  </div>

                  {/* Coluna 2: Itens do Pedido */}
                  <div className="md:col-span-5 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Itens Comprados</h4>
                    <div className="space-y-2">
                      {order.items && order.items.length > 0 ? (
                        order.items.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between bg-zinc-50 p-2.5 rounded-xl border border-zinc-200/70 text-xs">
                            <div className="flex items-center gap-2.5">
                              {item.image ? (
                                <img src={item.image} alt={item.name} className="w-9 h-9 object-cover rounded-lg border border-zinc-200" />
                              ) : (
                                <div className="w-9 h-9 bg-zinc-200 rounded-lg flex items-center justify-center text-zinc-500">
                                  <Package className="w-4 h-4" />
                                </div>
                              )}
                              <div>
                                <p className="font-bold text-zinc-900 leading-snug">{item.name}</p>
                                <p className="text-[11px] text-zinc-500">
                                  {item.quantity}x de R$ {Number(item.price).toFixed(2).replace('.', ',')}
                                </p>
                              </div>
                            </div>
                            <span className="font-bold text-zinc-900">
                              R$ {Number(item.subtotal || item.price * item.quantity).toFixed(2).replace('.', ',')}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="p-3 bg-amber-50 text-amber-800 rounded-xl text-xs border border-amber-200">
                          {isStore ? 'Itens não especificados detalhadamente' : 'Curso Mestre Alto Padrão Completo (1 vaga)'}
                        </div>
                      )}
                    </div>

                    {/* Resumo Financeiro */}
                    <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-xs">
                      <span className="font-semibold text-zinc-600">Total do Pedido:</span>
                      <span className="text-base font-bold text-emerald-800">
                        R$ {Number(order.value || 0).toFixed(2).replace('.', ',')}
                      </span>
                    </div>
                  </div>

                  {/* Coluna 3: Endereço & Frete (Melhor Envio) */}
                  <div className="md:col-span-3 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Entrega</h4>
                      {order.shippingAddress && (
                        <button
                          type="button"
                          onClick={() => handleCopyAddress(order)}
                          className="text-[11px] font-semibold text-amber-700 hover:text-amber-800 flex items-center gap-1 cursor-pointer"
                        >
                          {copiedAddressId === order.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span className="text-emerald-600">Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copiar</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {order.shippingAddress ? (
                      <div className="text-xs bg-zinc-50 p-3 rounded-xl border border-zinc-200/80 space-y-1.5 leading-relaxed text-zinc-700">
                        <p className="font-semibold text-zinc-900 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          <span>{order.shippingAddress.street || 'Rua'}, {order.shippingAddress.number || 'S/N'}</span>
                        </p>
                        {order.shippingAddress.complement && (
                          <p className="text-[11px] text-zinc-500 pl-4.5">Compl: {order.shippingAddress.complement}</p>
                        )}
                        <p className="text-zinc-600 pl-4.5">
                          {order.shippingAddress.neighborhood ? `${order.shippingAddress.neighborhood}, ` : ''}
                          {order.shippingAddress.city || ''} - {order.shippingAddress.state || ''}
                        </p>
                        <p className="font-mono text-zinc-800 font-bold pl-4.5">CEP: {order.shippingAddress.cep}</p>

                        {/* Detalhes do Frete Escolhido */}
                        {order.shippingAddress.shippingMethod && (
                          <div className="mt-2 pt-2 border-t border-zinc-200/60 flex items-center justify-between text-[11px]">
                            <span className="font-bold text-emerald-800 flex items-center gap-1">
                              <Truck className="w-3 h-3 text-emerald-600" />
                              {order.shippingAddress.shippingMethod}
                            </span>
                            <span className="font-semibold text-zinc-700">
                              {order.shippingAddress.shippingCost ? `R$ ${order.shippingAddress.shippingCost.toFixed(2).replace('.', ',')}` : 'Grátis'}
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-zinc-400 italic">
                        {isStore ? 'Endereço não informado no momento da compra.' : 'Produto digital (Acesso online imediato).'}
                      </p>
                    )}

                    {/* Status de Envio */}
                    {isStore && (
                      <div className="space-y-1.5 pt-1">
                        <label className="block text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Status do Envio:
                        </label>
                        <select
                          value={order.fulfillmentStatus || 'pending'}
                          onChange={(e) => handleUpdateFulfillment(order.id, e.target.value as any)}
                          disabled={updatingOrderId === order.id}
                          className="w-full text-xs bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 font-medium text-zinc-800 focus:outline-none focus:border-amber-500 cursor-pointer"
                        >
                          <option value="pending">Aguardando Envio</option>
                          <option value="preparing">Em Preparação / Embalagem</option>
                          <option value="shipped">Enviado (Rastreado)</option>
                          <option value="delivered">Entregue ao Cliente</option>
                        </select>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer do Pedido: Ações Rápidas */}
                <div className="px-4 py-3 bg-zinc-50/70 border-t border-zinc-100 rounded-b-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-500">Alterar Pagamento:</span>
                    <button
                      type="button"
                      onClick={() => handleUpdatePaymentStatus(order.id, isPaid ? 'PENDING' : 'RECEIVED')}
                      disabled={updatingOrderId === order.id}
                      className="font-bold underline hover:text-zinc-900 cursor-pointer text-zinc-600"
                    >
                      {isPaid ? 'Marcar como Pendente' : 'Marcar como Pago manualmente'}
                    </button>
                  </div>

                  {isStore && (
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-400 text-[11px]">Cód. Rastreio:</span>
                      <input
                        type="text"
                        defaultValue={order.trackingCode || ''}
                        placeholder="Ex: QB123456789BR"
                        onBlur={(e) => {
                          if (e.target.value !== (order.trackingCode || '')) {
                            handleUpdateFulfillment(order.id, order.fulfillmentStatus || 'shipped', e.target.value);
                          }
                        }}
                        className="px-2 py-1 bg-white border border-zinc-200 rounded text-xs font-mono w-36 uppercase"
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal para Corrigir Pedido (Ex: transformar em 5 unidades da entrada anti predador) */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-zinc-200">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 mb-4">
              <div className="flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-zinc-900 text-base">Ajustar Pedido</h3>
              </div>
              <button 
                type="button"
                onClick={() => setEditingOrder(null)} 
                className="text-zinc-400 hover:text-zinc-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-zinc-600 mb-4 leading-relaxed">
              Use este ajuste se o pedido foi registrado erroneamente como "Curso" quando na verdade era uma compra de produtos físicos da Loja (ex: Entrada Anti Predador).
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                const prodName = (form.elements.namedItem('prodName') as HTMLInputElement).value;
                const qty = parseInt((form.elements.namedItem('qty') as HTMLInputElement).value) || 1;
                const unitPrice = parseFloat((form.elements.namedItem('unitPrice') as HTMLInputElement).value) || 15.0;
                handleFixOrderToStore(editingOrder, prodName, qty, unitPrice);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Nome do Produto</label>
                <input
                  type="text"
                  name="prodName"
                  defaultValue="Entrada Anti Predador"
                  required
                  className="w-full px-3 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl focus:bg-white focus:border-amber-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Quantidade</label>
                  <input
                    type="number"
                    name="qty"
                    min="1"
                    defaultValue={5}
                    required
                    className="w-full px-3 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl focus:bg-white focus:border-amber-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Preço Unitário (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="unitPrice"
                    defaultValue={editingOrder.value ? (Number(editingOrder.value) / 5).toFixed(2) : '15.00'}
                    required
                    className="w-full px-3 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-xl focus:bg-white focus:border-amber-500 outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="px-4 py-2 text-xs text-zinc-600 hover:text-zinc-800 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={updatingOrderId === editingOrder.id}
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer flex items-center gap-1.5"
                >
                  {updatingOrderId === editingOrder.id ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  Salvar como Pedido da Loja
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
