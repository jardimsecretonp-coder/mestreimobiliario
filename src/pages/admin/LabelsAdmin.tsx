import React, { useState, useEffect } from 'react';
import { 
  Printer, 
  Package, 
  Search, 
  Truck, 
  MapPin, 
  Phone, 
  Mail, 
  CheckCircle2, 
  Clock, 
  RefreshCw, 
  ShoppingBag, 
  ExternalLink,
  Tag,
  User,
  Download,
  AlertCircle
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';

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
  customerCpf?: string;
  shippingAddress?: ShippingAddress | null;
  items?: OrderItem[];
  billingType?: string;
  status?: 'PENDING' | 'RECEIVED' | 'CONFIRMED' | 'OVERDUE' | 'CANCELLED';
  value?: number;
  createdAt?: string;
  paidAt?: string;
  trackingCode?: string;
  fulfillmentStatus?: 'pending' | 'preparing' | 'shipped' | 'delivered';
}

export default function LabelsAdmin() {
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending'>('all');
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [popupAlert, setPopupAlert] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, 'orders'));
      const list: StoreOrder[] = snap.docs.map(d => ({
        id: d.id,
        ...d.data()
      } as StoreOrder));

      // Filtra apenas pedidos da loja
      const storeList = list.filter(o => o.orderType === 'store' || (o.items && o.items.some(i => i.productId !== 'curso_completo')));

      // Ordena por data decrescente
      storeList.sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA;
      });

      setOrders(storeList);
    } catch (err) {
      console.error('Erro ao buscar pedidos da loja para etiquetas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedOrderIds(filteredOrders.map(o => o.id));
    } else {
      setSelectedOrderIds([]);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedOrderIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const printOrDownloadOrders = (targetIds: string[]) => {
    if (targetIds.length === 0) {
      setPopupAlert('Por favor, selecione ao menos um pedido para gerar o PDF da etiqueta.');
      setTimeout(() => setPopupAlert(null), 4000);
      return;
    }

    const listToPrint = orders.filter(o => targetIds.includes(o.id));
    if (listToPrint.length === 0) return;

    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      setPopupAlert('O bloqueador de pop-ups impediu abrir a janela de PDF. Por favor, permita pop-ups para este site.');
      setTimeout(() => setPopupAlert(null), 5000);
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <title>Etiquetas de Envio - Mestre Alto Padrão</title>
        <style>
          body { font-family: Arial, sans-serif; color: #111; margin: 0; padding: 20px; background: #fff; }
          .label-container { border: 2px solid #000; border-radius: 12px; padding: 24px; margin-bottom: 30px; page-break-inside: avoid; background: #fff; max-width: 700px; margin-left: auto; margin-right: auto; }
          .header { border-bottom: 2px dashed #666; padding-bottom: 12px; margin-bottom: 16px; }
          .header h4 { margin: 0 0 4px 0; font-size: 14px; font-weight: bold; }
          .header p { margin: 2px 0; font-size: 11px; color: #444; }
          .destinatario { background: #f4f4f4; border: 1px solid #ccc; border-radius: 8px; padding: 16px; margin-bottom: 16px; }
          .dest-badge { background: #000; color: #fff; font-size: 10px; font-weight: bold; padding: 3px 8px; border-radius: 4px; display: inline-block; margin-bottom: 8px; }
          .dest-name { font-size: 18px; font-weight: bold; margin-bottom: 4px; }
          .dest-address { font-size: 13px; line-height: 1.4; font-weight: bold; }
          .footer-info { display: flex; justify-content: space-between; font-size: 11px; border-top: 1px solid #ddd; padding-top: 12px; margin-top: 12px; }
          @media print {
            body { padding: 0; }
            .label-container { border: 2px solid #000; box-shadow: none; margin: 0 auto 20px auto; }
          }
        </style>
      </head>
      <body>
        ${listToPrint.map(order => {
          const addr = order.shippingAddress;
          const shippingCostValue = addr?.shippingCost !== undefined ? addr.shippingCost : 0;
          return `
            <div class="label-container">
              <div class="header">
                <div style="font-size: 10px; font-weight: bold; color: #666; text-transform: uppercase;">Remetente:</div>
                <h4>MESTRE ALTO PADRÃO — LOJA OFICIAL</h4>
                <p>CNPJ: 62.487.773/0001-00 • Contato: (54) 99423-5848</p>
                <p>Rua Antonio Schoeler, 4179 — Linha Imperial, Nova Petrópolis / RS</p>
              </div>

              <div class="destinatario">
                <div class="dest-badge">DESTINATÁRIO</div>
                <div style="float: right; font-size: 12px; font-weight: bold;">Tel: ${order.customerPhone || 'Não informado'}</div>
                <div class="dest-name">${order.customerName || 'Cliente Mestre Alto Padrão'}</div>
                <div style="font-size: 11px; color: #555; margin-bottom: 8px;">${order.customerEmail || ''}</div>
                <div class="dest-address">
                  ${addr?.street || 'Endereço não informado'}, ${addr?.number || 'S/N'} ${addr?.complement ? `- ${addr.complement}` : ''}<br>
                  Bairro: ${addr?.neighborhood || '—'}<br>
                  ${addr?.city || '—'} / ${addr?.state || '—'} — CEP: ${addr?.cep || '—'}
                </div>
              </div>

              <div style="display: flex; justify-content: space-between; font-size: 12px;">
                <div>
                  <strong>Itens:</strong>
                  <ul style="margin: 4px 0 0 16px; padding: 0; color: #333;">
                    ${order.items && order.items.length > 0 
                      ? order.items.map(i => `<li>${i.quantity}x ${i.name}</li>`).join('') 
                      : '<li>1x Produto Loja Mestre Alto Padrão</li>'}
                  </ul>
                </div>
                <div style="text-align: right;">
                  <div><strong>Frete:</strong> ${addr?.shippingMethod || 'PAC / SEDEX'}</div>
                  <div style="margin-top: 4px;"><strong>Frete Pago:</strong> R$ ${shippingCostValue.toFixed(2).replace('.', ',')}</div>
                </div>
              </div>

              <div class="footer-info">
                <span>Pedido: ${order.paymentId ? order.paymentId.slice(-8) : order.id.slice(-8)}</span>
                <span>Data: ${order.createdAt ? new Date(order.createdAt).toLocaleDateString('pt-BR') : ''}</span>
              </div>
            </div>
          `;
        }).join('')}
        <script>
          window.onload = function() {
            setTimeout(() => {
              window.print();
            }, 400);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  // Filtragem
  const filteredOrders = orders.filter(order => {
    if (statusFilter === 'paid' && !(order.status === 'RECEIVED' || order.status === 'CONFIRMED')) return false;
    if (statusFilter === 'pending' && (order.status === 'RECEIVED' || order.status === 'CONFIRMED')) return false;

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchName = order.customerName?.toLowerCase().includes(q);
      const matchEmail = order.customerEmail?.toLowerCase().includes(q);
      const matchPhone = order.customerPhone?.toLowerCase().includes(q);
      const matchPaymentId = order.paymentId?.toLowerCase().includes(q);
      const matchCity = order.shippingAddress?.city?.toLowerCase().includes(q);
      const matchCep = order.shippingAddress?.cep?.toLowerCase().includes(q);
      const matchItems = order.items?.some(i => i.name.toLowerCase().includes(q));
      if (!matchName && !matchEmail && !matchPhone && !matchPaymentId && !matchCity && !matchCep && !matchItems) {
        return false;
      }
    }

    return true;
  });

  const paidCount = orders.filter(o => o.status === 'RECEIVED' || o.status === 'CONFIRMED').length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Alert Banner if popup blocked */}
      {popupAlert && (
        <div className="bg-amber-500 text-zinc-950 px-4 py-3 rounded-xl font-bold text-xs flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{popupAlert}</span>
          </div>
          <button onClick={() => setPopupAlert(null)} className="underline text-xs cursor-pointer">Fechar</button>
        </div>
      )}

      {/* Header (Hidden in print) */}
      <div className="print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600">
              <Tag className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-zinc-900">Etiquetas de Envio (Loja E-commerce)</h1>
          </div>
          <p className="text-zinc-500 text-sm">
            Sincronizado automaticamente com os pedidos da loja para download em PDF das etiquetas de despacho.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => printOrDownloadOrders(selectedOrderIds)}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs rounded-xl flex items-center gap-2 shadow-sm transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download das Etiquetas Selecionadas (PDF) ({selectedOrderIds.length})</span>
          </button>

          <button
            type="button"
            onClick={fetchOrders}
            disabled={loading}
            className="px-4 py-2.5 bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-700 text-xs font-semibold rounded-xl flex items-center gap-2 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Atualizar</span>
          </button>
        </div>
      </div>

      {/* Filters Bar (Hidden in print) */}
      <div className="print:hidden bg-white p-4 rounded-2xl border border-zinc-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Buscar por cliente, cidade, CEP ou produto..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-4 py-2 text-xs text-zinc-800 outline-none focus:border-amber-500 transition"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg transition ${statusFilter === 'all' ? 'bg-white text-zinc-900 shadow-2xs' : 'text-zinc-600 hover:text-zinc-900'}`}
            >
              Todos ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('paid')}
              className={`px-3 py-1.5 rounded-lg transition ${statusFilter === 'paid' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-zinc-600 hover:text-zinc-900'}`}
            >
              Pagos ({paidCount})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('pending')}
              className={`px-3 py-1.5 rounded-lg transition ${statusFilter === 'pending' ? 'bg-white text-amber-700 shadow-2xs' : 'text-zinc-600 hover:text-zinc-900'}`}
            >
              Pendentes ({orders.length - paidCount})
            </button>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-zinc-700 bg-zinc-50 px-3 py-2 rounded-xl border border-zinc-200 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={selectedOrderIds.length === filteredOrders.length && filteredOrders.length > 0}
              onChange={handleSelectAll}
              className="rounded text-amber-600 focus:ring-amber-500 w-4 h-4"
            />
            <span>Selecionar Todos</span>
          </label>
        </div>
      </div>

      {/* Loading & Empty States */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <RefreshCw className="w-8 h-8 animate-spin text-amber-500 mx-auto" />
          <p className="text-xs text-zinc-500 font-medium">Carregando pedidos da loja...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-zinc-200 text-center space-y-3">
          <Package className="w-12 h-12 text-zinc-300 mx-auto" />
          <h3 className="font-bold text-zinc-800 text-base">Nenhum pedido de loja encontrado</h3>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            Os pedidos realizados pelos clientes na loja virtual aparecerão automaticamente aqui para geração de etiquetas.
          </p>
        </div>
      ) : (
        /* Grid / Printable Container */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:block print:space-y-6">
          {filteredOrders.map((order) => {
            const isSelected = selectedOrderIds.includes(order.id);
            const isPaid = order.status === 'RECEIVED' || order.status === 'CONFIRMED';
            const addr = order.shippingAddress;
            const shippingCostValue = addr?.shippingCost !== undefined ? addr.shippingCost : 0;

            return (
              <div 
                key={order.id}
                className={`bg-white rounded-2xl border-2 transition-all p-6 relative flex flex-col justify-between print:border-black print:shadow-none print:break-inside-avoid ${
                  isSelected ? 'border-amber-500 shadow-md bg-amber-50/10' : 'border-zinc-200 shadow-2xs hover:border-zinc-300'
                }`}
              >
                {/* Top Selection & Status Bar (Hidden in print) */}
                <div className="print:hidden flex items-center justify-between pb-3 mb-4 border-b border-zinc-100">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleSelect(order.id)}
                      className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
                    />
                    <span className="text-xs font-mono font-bold text-zinc-600">
                      ID: {order.paymentId ? order.paymentId.slice(-8) : order.id.slice(-8)}
                    </span>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {isPaid ? 'Pago' : 'Pendente'}
                    </span>
                  </div>

                  <span className="text-[11px] text-zinc-400">
                    {order.createdAt ? new Date(order.createdAt).toLocaleDateString('pt-BR') : ''}
                  </span>
                </div>

                {/* ETIQUETA DE ENVIO OFICIAL (Layout otimizado para impressão) */}
                <div className="space-y-4 font-sans text-zinc-900">
                  
                  {/* Cabeçalho da Etiqueta: Remetente */}
                  <div className="border-b-2 border-dashed border-zinc-300 pb-3">
                    <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-0.5">Remetente:</div>
                    <div className="font-bold text-xs text-zinc-800">MESTRE ALTO PADRÃO — LOJA OFICIAL</div>
                    <div className="text-[11px] text-zinc-600">CNPJ: 62.487.773/0001-00 • Contato: (54) 99423-5848</div>
                    <div className="text-[11px] text-zinc-600">Rua Antonio Schoeler, 4179 — Linha Imperial, Nova Petrópolis / RS</div>
                  </div>

                  {/* Destinatário (Destaque principal) */}
                  <div className="bg-zinc-50 print:bg-transparent p-4 rounded-xl border border-zinc-200 print:border-black space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider bg-zinc-900 print:bg-black text-white px-2 py-0.5 rounded">
                        DESTINATÁRIO
                      </span>
                      <span className="text-xs font-mono font-bold text-zinc-700">
                        Tel: {order.customerPhone || 'Não informado'}
                      </span>
                    </div>

                    <div>
                      <div className="font-serif font-black text-lg text-zinc-900 tracking-tight">
                        {order.customerName || 'Cliente Mestre Alto Padrão'}
                      </div>
                      <div className="text-xs text-zinc-600">{order.customerEmail}</div>
                    </div>

                    <div className="pt-2 border-t border-zinc-200 text-xs space-y-0.5 text-zinc-800 font-medium">
                      <div className="font-bold text-sm">
                        {addr?.street || 'Endereço não informado'}, {addr?.number || 'S/N'} {addr?.complement ? `- ${addr.complement}` : ''}
                      </div>
                      <div>Bairro: {addr?.neighborhood || '—'}</div>
                      <div className="text-sm font-bold">
                        {addr?.city || '—'} / {addr?.state || '—'} — CEP: <span className="font-mono">{addr?.cep || '—'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Detalhes do Pedido e Frete */}
                  <div className="grid grid-cols-2 gap-3 text-xs pt-1 border-t border-zinc-100">
                    <div>
                      <span className="text-[10px] font-bold text-zinc-400 uppercase block">Itens do Pedido:</span>
                      <ul className="list-disc list-inside text-zinc-700 font-medium space-y-0.5 max-h-20 overflow-y-auto">
                        {order.items && order.items.length > 0 ? (
                          order.items.map((item, idx) => (
                            <li key={idx} className="truncate">
                              {item.quantity}x {item.name}
                            </li>
                          ))
                        ) : (
                          <li>1x Produto Loja Mestre Alto Padrão</li>
                        )}
                      </ul>
                    </div>

                    <div className="text-right space-y-1">
                      <div>
                        <span className="text-[10px] font-bold text-zinc-400 uppercase block">Frete Escolhido:</span>
                        <span className="font-semibold text-zinc-800">{addr?.shippingMethod || 'PAC / SEDEX'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-zinc-400 uppercase block">Frete Pago:</span>
                        <span className="font-black text-amber-700 text-sm">
                          R$ {shippingCostValue.toFixed(2).replace('.', ',')}
                        </span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Footer Print Actions (Hidden in print) */}
                <div className="print:hidden pt-4 mt-4 border-t border-zinc-100 flex items-center justify-between text-xs">
                  <span className="text-zinc-400 font-mono text-[11px]">
                    Pagamento: {order.billingType || 'PIX / Cartão'}
                  </span>
                  <button
                    type="button"
                    onClick={() => printOrDownloadOrders([order.id])}
                    className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download da Etiqueta (PDF)</span>
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
