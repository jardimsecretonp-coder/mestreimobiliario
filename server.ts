import express from 'express';
import path from 'path';
import multer from 'multer';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Asaas Configuration (Production API)
  const ASAAS_API_KEY = process.env.ASAAS_API_KEY || "";
  const ASAAS_API_URL = 'https://api.asaas.com/v3';

  // Configure Multer for video uploads
  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const cleanBase = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
      const uniqueName = `${cleanBase}-${Date.now()}-${Math.floor(Math.random() * 10000)}${ext}`;
      cb(null, uniqueName);
    }
  });

  // Multer storage without file size limits for course videos and lesson media
  const upload = multer({ 
    storage
    // No fileSize limit - allows uploading videos of any size
  });

  app.use(express.json({ limit: '1000mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1000mb' }));

  // Config API Endpoints
  const configPath = path.join(process.cwd(), 'public', 'config.json');
  
  app.get('/api/config', (req, res) => {
    if (fs.existsSync(configPath)) {
      try {
        const data = fs.readFileSync(configPath, 'utf8');
        res.json(JSON.parse(data));
      } catch (e) {
        res.json({});
      }
    } else {
      res.json({});
    }
  });

  app.post('/api/config', (req, res) => {
    try {
      fs.writeFileSync(configPath, JSON.stringify(req.body, null, 2));
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ error: 'Failed to save config' });
    }
  });


  // Upload API Endpoint (supports single or multiple files with any field name)
  app.post('/api/upload', upload.any(), (req, res) => {
    const files = (req.files as Express.Multer.File[]) || [];
    if (files.length === 0) {
      return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
    }
    const urls = files.map(file => `/uploads/${file.filename}`);
    res.json({ 
      url: urls[0],
      urls: urls,
      count: urls.length
    });
  });

  // Base64 image converter endpoint (converts large client-side base64 strings into permanent static URLs)
  app.post('/api/upload-base64', (req, res) => {
    try {
      const { base64, filename } = req.body || {};
      if (!base64 || typeof base64 !== 'string') {
        return res.status(400).json({ error: 'Base64 image is required' });
      }
      const matches = base64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      let buffer: Buffer;
      let ext = '.jpg';
      if (matches && matches.length === 3) {
        const mime = matches[1];
        if (mime.includes('png')) ext = '.png';
        else if (mime.includes('webp')) ext = '.webp';
        buffer = Buffer.from(matches[2], 'base64');
      } else {
        buffer = Buffer.from(base64, 'base64');
      }
      const cleanName = (filename || 'visual_img').replace(/[^a-zA-Z0-9_-]/g, '_');
      const uniqueName = `${cleanName}-${Date.now()}-${Math.floor(Math.random() * 10000)}${ext}`;
      const filePath = path.join(uploadDir, uniqueName);
      fs.writeFileSync(filePath, buffer);
      return res.json({ url: `/uploads/${uniqueName}` });
    } catch (err: any) {
      console.error('Error saving base64 to file:', err);
      res.status(500).json({ error: 'Failed to process base64 upload' });
    }
  });

  // ==========================================
  // ASAAS PAYMENT GATEWAY ENDPOINTS
  // ==========================================

  // Helper para buscar ou cadastrar cliente na Asaas
  async function getOrCreateAsaasCustomer(name?: string, email?: string, cpfCnpj?: string, phone?: string): Promise<string> {
    const rawCpf = cpfCnpj ? cpfCnpj.replace(/\D/g, '') : '';
    // Jamais pré-preencher com o CNPJ do lojista (62487773000100); deixar em branco para o cliente
    const cleanCpf = (rawCpf && rawCpf !== '62487773000100') ? rawCpf : undefined;
    const cleanEmail = (email || 'contato@mestreabelheiro.com').trim().toLowerCase();
    const cleanName = (name || 'Cliente Mestre Abelheiro').trim();
    const cleanPhone = (phone || '').replace(/\D/g, '');

    try {
      const searchUrl = `${ASAAS_API_URL}/customers?email=${encodeURIComponent(cleanEmail)}`;
      const findRes = await fetch(searchUrl, {
        headers: { 'access_token': ASAAS_API_KEY }
      });
      const findData: any = await findRes.json();
      if (findData.data && findData.data.length > 0) {
        const existing = findData.data[0];
        // Se o cliente existente na Asaas estiver indevidamente associado ao CNPJ do lojista, desvincula
        if (existing.cpfCnpj === '62487773000100' || existing.cpfCnpj === '62.487.773/0001-00') {
          try {
            const patchBody = cleanCpf ? { cpfCnpj: cleanCpf } : { cpfCnpj: null };
            await fetch(`${ASAAS_API_URL}/customers/${existing.id}`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'access_token': ASAAS_API_KEY
              },
              body: JSON.stringify(patchBody)
            });
          } catch (cleanErr) {
            console.warn('Falha ao desvincular CNPJ do lojista no cliente Asaas:', cleanErr);
          }
        }
        return existing.id;
      }
    } catch (e) {
      console.warn('Busca de cliente Asaas:', e);
    }

    // Cria novo cliente na Asaas com o campo de CPF/CNPJ em branco
    const newCustomerPayload: any = {
      name: cleanName,
      email: cleanEmail,
      mobilePhone: cleanPhone || undefined,
      notificationDisabled: false
    };

    // Inclui apenas se o próprio cliente tiver informado um CPF/CNPJ válido (nunca o do lojista)
    if (cleanCpf) {
      newCustomerPayload.cpfCnpj = cleanCpf;
    }

    const createRes = await fetch(`${ASAAS_API_URL}/customers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'access_token': ASAAS_API_KEY
      },
      body: JSON.stringify(newCustomerPayload)
    });
    const createData: any = await createRes.json();
    if (!createRes.ok) {
      throw new Error(createData.errors?.[0]?.description || 'Erro ao cadastrar cliente na Asaas.');
    }
    return createData.id;
  }

  // 1. Gera Link de Pagamento Completo Asaas (PIX + Cartão até 12x + Boleto)
  app.post('/api/asaas/create-payment-link', async (req, res) => {
    try {
      const { name, email, cpfCnpj, phone, value, description, orderType } = req.body;
      const origin = req.headers.origin || `http://localhost:${PORT}`;

      const customerId = await getOrCreateAsaasCustomer(name, email, cpfCnpj, phone);
      const dueDate = new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0];

      const isStoreOrder = orderType === 'store';
      const defaultDesc = isStoreOrder 
        ? 'Pedido Loja Mestre Abelheiro' 
        : 'Curso Mestre Abelheiro Completo — Meliponicultura (Acesso Vitalício)';
      const cleanRefEmail = (email || 'cliente').trim().toLowerCase().replace(/[^a-z0-9@._-]/g, '');

      const chargeRes = await fetch(`${ASAAS_API_URL}/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'access_token': ASAAS_API_KEY
        },
        body: JSON.stringify({
          customer: customerId,
          billingType: 'UNDEFINED', // Permite Cartão de Crédito em até 12x, PIX e Boleto
          value: Number(value) || 97.00,
          dueDate: dueDate,
          description: (description && description.trim()) ? description.trim() : defaultDesc,
          externalReference: `${isStoreOrder ? 'loja' : 'curso'}_${cleanRefEmail}_${Date.now()}`
        })
      });

      const chargeData: any = await chargeRes.json();
      if (!chargeRes.ok || !chargeData.invoiceUrl) {
        console.error("Asaas charge error:", chargeData);
        return res.status(chargeRes.status).json({ 
          error: chargeData.errors?.[0]?.description || 'Erro ao gerar checkout na Asaas.' 
        });
      }

      res.json({ id: chargeData.id, url: chargeData.invoiceUrl });
    } catch (error: any) {
      console.error("Asaas paymentLink error:", error);
      res.status(500).json({ error: error.message || 'Falha na comunicação com a Asaas.' });
    }
  });

  // 2. Emissão de PIX Instantâneo com QR Code e Copia e Cola
  app.post('/api/asaas/create-pix', async (req, res) => {
    try {
      const { name, email, cpfCnpj, phone, value, description, orderType } = req.body;
      if (!name || !email) {
        return res.status(400).json({ error: 'Nome e E-mail são obrigatórios para emissão do PIX.' });
      }

      const cleanEmail = email.trim().toLowerCase();
      const customerId = await getOrCreateAsaasCustomer(name, email, cpfCnpj, phone);

      // Cria a cobrança PIX na Asaas
      const dueDate = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];
      const isStoreOrder = orderType === 'store';
      const defaultDesc = isStoreOrder 
        ? 'Pedido Loja Mestre Abelheiro' 
        : 'Curso Mestre Abelheiro — Meliponicultura Completo (Acesso Vitalício)';
      const cleanRefEmail = cleanEmail.replace(/[^a-z0-9@._-]/g, '');

      const chargeRes = await fetch(`${ASAAS_API_URL}/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'access_token': ASAAS_API_KEY
        },
        body: JSON.stringify({
          customer: customerId,
          billingType: 'PIX',
          value: Number(value) || 97.00,
          dueDate: dueDate,
          description: (description && description.trim()) ? description.trim() : defaultDesc,
          externalReference: `${isStoreOrder ? 'loja' : 'curso'}_${cleanRefEmail}_${Date.now()}`
        })
      });

      const chargeData: any = await chargeRes.json();
      if (!chargeRes.ok) {
        return res.status(chargeRes.status).json({
          error: chargeData.errors?.[0]?.description || 'Erro ao gerar cobrança PIX na Asaas.'
        });
      }

      const paymentId = chargeData.id;

      // Obtém o QR Code e a chave Copia e Cola da Asaas
      const qrRes = await fetch(`${ASAAS_API_URL}/payments/${paymentId}/pixQrCode`, {
        headers: { 'access_token': ASAAS_API_KEY }
      });
      const qrData: any = await qrRes.json();

      res.json({
        success: true,
        paymentId,
        invoiceUrl: chargeData.invoiceUrl,
        value: chargeData.value,
        dueDate: chargeData.dueDate,
        encodedImage: qrData.encodedImage, // Imagem Base64 do QR Code
        payload: qrData.payload, // Chave Copia e Cola
        expirationDate: qrData.expirationDate
      });
    } catch (error: any) {
      console.error("Asaas create-pix error:", error);
      res.status(500).json({ error: error.message || 'Falha ao processar PIX com Asaas' });
    }
  });

  // 3. Consulta de Status do Pagamento em Tempo Real (suporta query param e param de rota)
  app.get(['/api/asaas/check-status', '/api/asaas/check-status/:paymentId'], async (req, res) => {
    try {
      const paymentId = req.params.paymentId || (req.query.paymentId as string);
      if (!paymentId) {
        return res.status(400).json({ error: 'paymentId é obrigatório' });
      }

      const response = await fetch(`${ASAAS_API_URL}/payments/${paymentId}`, {
        headers: { 'access_token': ASAAS_API_KEY }
      });
      if (!response.ok) {
        return res.status(response.status).json({ error: 'Cobrança não encontrada na Asaas' });
      }
      const data: any = await response.json();

      const isPaid = data.status === 'RECEIVED' || data.status === 'CONFIRMED' || data.status === 'RECEIVED_IN_CASH';
      res.json({
        id: data.id,
        status: data.status,
        isPaid,
        value: data.value,
        paymentDate: data.paymentDate || data.clientPaymentDate || null
      });
    } catch (error: any) {
      console.error("Asaas check status error:", error);
      res.status(500).json({ error: 'Erro ao consultar status na Asaas' });
    }
  });

  // 3.1 Sincronização em tempo real de pedidos com a API Asaas
  app.get('/api/asaas/sync-orders', async (req, res) => {
    try {
      const response = await fetch(`${ASAAS_API_URL}/payments?limit=100`, {
        headers: { 'access_token': ASAAS_API_KEY }
      });
      if (!response.ok) {
        return res.status(response.status).json({ error: 'Erro ao consultar pagamentos na Asaas' });
      }
      const data: any = await response.json();
      res.json({
        success: true,
        payments: data.data || []
      });
    } catch (error: any) {
      console.error("Asaas sync orders error:", error);
      res.status(500).json({ error: 'Erro ao sincronizar com Asaas' });
    }
  });

  // 3.2 Atualização / Desvinculação de CPF de cliente Asaas (para liberação de antecipação)
  app.post('/api/asaas/update-customer-cpf', async (req, res) => {
    try {
      const { customerId, cpfCnpj } = req.body;
      if (!customerId) {
        return res.status(400).json({ error: 'customerId é obrigatório' });
      }

      const cleanCpf = cpfCnpj ? String(cpfCnpj).replace(/\D/g, '') : '';
      if (cleanCpf === '62487773000100') {
        return res.status(400).json({ error: 'Não é permitido vincular o CNPJ do lojista (62487773000100) a clientes.' });
      }

      const patchBody = cleanCpf ? { cpfCnpj: cleanCpf } : { cpfCnpj: null };
      const response = await fetch(`${ASAAS_API_URL}/customers/${customerId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'access_token': ASAAS_API_KEY
        },
        body: JSON.stringify(patchBody)
      });

      const data = await response.json();
      if (!response.ok) {
        return res.status(response.status).json({
          error: data.errors?.[0]?.description || 'Erro ao atualizar CPF do cliente na Asaas.'
        });
      }

      res.json({ success: true, customer: data });
    } catch (error: any) {
      console.error('Error updating customer CPF in Asaas:', error);
      res.status(500).json({ error: error.message || 'Falha ao atualizar CPF na Asaas' });
    }
  });

  // 3.3 Verificação de clientes com CNPJ do lojista no Asaas
  app.get('/api/asaas/anticipation-check', async (req, res) => {
    try {
      const response = await fetch(`${ASAAS_API_URL}/customers?cpfCnpj=62487773000100`, {
        headers: { 'access_token': ASAAS_API_KEY }
      });
      if (!response.ok) {
        return res.status(response.status).json({ error: 'Erro ao verificar clientes na Asaas' });
      }
      const data: any = await response.json();
      res.json({
        totalCount: data.totalCount || 0,
        customers: (data.data || []).map((c: any) => ({
          id: c.id,
          name: c.name,
          email: c.email,
          phone: c.mobilePhone || c.phone,
          cpfCnpj: c.cpfCnpj
        }))
      });
    } catch (error: any) {
      console.error('Anticipation check error:', error);
      res.status(500).json({ error: 'Erro ao verificar clientes' });
    }
  });

  // 4. Webhook de Confirmação da Asaas
  app.post('/api/asaas/webhook', (req, res) => {
    try {
      const event = req.body;
      console.log('Asaas Webhook Notification:', event?.event, event?.payment?.id);
      res.json({ received: true });
    } catch (e) {
      res.status(500).json({ error: 'Webhook processing error' });
    }
  });

  // ==========================================
  // MELHOR ENVIO SHIPPING INTEGRATION
  // ==========================================
  const MELHOR_ENVIO_TOKEN = process.env.MELHOR_ENVIO_TOKEN || '';
  const MELHOR_ENVIO_ORIGIN_CEP = (process.env.MELHOR_ENVIO_ORIGIN_CEP || '13010001').replace(/\D/g, '');
  const MELHOR_ENVIO_ENV = process.env.MELHOR_ENVIO_ENVIRONMENT || 'production';
  const MELHOR_ENVIO_API_URL = MELHOR_ENVIO_ENV === 'sandbox'
    ? 'https://sandbox.melhorenvio.com.br'
    : 'https://melhorenvio.com.br';

  // Helper para estimativa regional de contingência brasileira (Correios PAC e SEDEX)
  function getFallbackShippingOptions(destCep: string, itemsCount: number = 1, totalValue: number = 97) {
    const cleanCep = destCep.replace(/\D/g, '');
    const prefix = parseInt(cleanCep.slice(0, 2), 10) || 13;
    const weightFactor = Math.max(1, 1 + (itemsCount - 1) * 0.25);

    let basePac = 23.50;
    let baseSedex = 38.00;
    let daysPac = 5;
    let daysSedex = 2;

    if (prefix >= 1 && prefix <= 19) {
      // São Paulo (Origem próxima)
      basePac = 17.90;
      baseSedex = 24.50;
      daysPac = 3;
      daysSedex = 1;
    } else if (prefix >= 20 && prefix <= 28) {
      // Rio de Janeiro
      basePac = 23.80;
      baseSedex = 38.40;
      daysPac = 4;
      daysSedex = 2;
    } else if (prefix >= 30 && prefix <= 39) {
      // Minas Gerais
      basePac = 24.50;
      baseSedex = 39.80;
      daysPac = 5;
      daysSedex = 2;
    } else if ((prefix >= 80 && prefix <= 99)) {
      // Sul (PR, SC, RS)
      basePac = 27.80;
      baseSedex = 46.50;
      daysPac = 5;
      daysSedex = 2;
    } else if (prefix >= 70 && prefix <= 79) {
      // Centro-Oeste / Distrito Federal (ex: 72006-495 Brasília/Taguatinga)
      basePac = 29.90;
      baseSedex = 52.00;
      daysPac = 5;
      daysSedex = 2;
    } else if (prefix >= 40 && prefix <= 65) {
      // Nordeste
      basePac = 35.90;
      baseSedex = 62.50;
      daysPac = 7;
      daysSedex = 3;
    } else {
      // Norte e regiões remotas
      basePac = 45.00;
      baseSedex = 79.00;
      daysPac = 9;
      daysSedex = 4;
    }

    return [
      {
        id: 'melhor_envio_correios_pac',
        name: 'PAC',
        company: 'Correios',
        companyPicture: 'https://sandbox.melhorenvio.com.br/images/shipping-companies/correios.png',
        price: parseFloat((basePac * weightFactor).toFixed(2)),
        deliveryTime: daysPac,
        deliveryRange: { min: Math.max(1, daysPac - 1), max: daysPac + 2 }
      },
      {
        id: 'melhor_envio_correios_sedex',
        name: 'SEDEX',
        company: 'Correios',
        companyPicture: 'https://sandbox.melhorenvio.com.br/images/shipping-companies/correios.png',
        price: parseFloat((baseSedex * weightFactor).toFixed(2)),
        deliveryTime: daysSedex,
        deliveryRange: { min: 1, max: daysSedex + 1 }
      }
    ];
  }

  // Rota de cálculo de frete (Melhor Envio / Correios PAC e SEDEX)
  app.post('/api/shipping/calculate', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');

    try {
      const destinationCep = req.body.destinationCep || req.body.toPostalCode || req.body.cep || '';
      const items = req.body.items || req.body.products || [];
      const cleanDestCep = destinationCep.toString().replace(/\D/g, '');

      if (!cleanDestCep || cleanDestCep.length < 8) {
        return res.status(200).json({ 
          error: 'CEP de destino inválido. Informe 8 dígitos.',
          options: []
        });
      }

      const totalItemsCount = Array.isArray(items) 
        ? items.reduce((acc: number, i: any) => acc + (Number(i.quantity) || 1), 0)
        : 1;
      const totalOrderValue = Array.isArray(items)
        ? items.reduce((acc: number, i: any) => acc + (Number(i.price) * (Number(i.quantity) || 1)), 0)
        : 97;

      // Se houver token do Melhor Envio configurado, consulta a API oficial do Melhor Envio
      if (MELHOR_ENVIO_TOKEN && MELHOR_ENVIO_TOKEN.trim() !== '') {
        try {
          const calculateUrl = `${MELHOR_ENVIO_API_URL}/api/v2/me/shipment/calculate`;
          const packageWeight = Math.min(30, Math.max(0.5, totalItemsCount * 0.4)); // ~400g por item padrão
          const packageDim = Math.min(100, Math.max(15, 12 + totalItemsCount * 2));

          const meRes = await fetch(calculateUrl, {
            method: 'POST',
            signal: AbortSignal.timeout(5000), // Evita timeout prolongado de gateway
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${MELHOR_ENVIO_TOKEN.trim()}`,
              'User-Agent': 'Mestre Abelheiro (contato@mestreabelheiro.com)'
            },
            body: JSON.stringify({
              from: { postal_code: MELHOR_ENVIO_ORIGIN_CEP },
              to: { postal_code: cleanDestCep },
              package: {
                height: packageDim,
                width: packageDim,
                length: packageDim,
                weight: packageWeight
              },
              options: {
                receipt: false,
                own_hand: false,
                insurance_value: Math.max(20, totalOrderValue)
              }
            })
          });

          if (meRes.ok) {
            const rawOptions: any[] = await meRes.json();
            if (Array.isArray(rawOptions) && rawOptions.length > 0) {
              // Filtrar estritamente PAC e SEDEX (Correios) conforme solicitação do cliente
              const isPacOrSedex = (name: string, company: string) => {
                const n = (name || '').toUpperCase();
                const c = (company || '').toUpperCase();
                return (n.includes('PAC') || n.includes('SEDEX')) && !n.includes('MINI');
              };

              const validOptions = rawOptions
                .filter(opt => !opt.error && opt.price && parseFloat(opt.price) > 0 && isPacOrSedex(opt.name, opt.company?.name))
                .map(opt => ({
                  id: opt.id || `me_${opt.name?.toLowerCase().replace(/\s+/g, '_')}`,
                  name: opt.name?.toUpperCase().includes('SEDEX') ? 'SEDEX' : 'PAC',
                  company: 'Correios',
                  companyPicture: 'https://sandbox.melhorenvio.com.br/images/shipping-companies/correios.png',
                  price: parseFloat(opt.custom_price || opt.price),
                  deliveryTime: parseInt(opt.custom_delivery_time || opt.delivery_time, 10) || 5,
                  deliveryRange: opt.delivery_range ? {
                    min: opt.delivery_range.min,
                    max: opt.delivery_range.max
                  } : undefined
                }))
                .sort((a, b) => a.price - b.price);

              if (validOptions.length > 0) {
                return res.status(200).json({
                  success: true,
                  source: 'melhor_envio_api',
                  originCep: MELHOR_ENVIO_ORIGIN_CEP,
                  destinationCep: cleanDestCep,
                  options: validOptions
                });
              }
            }
          } else {
            console.warn('Melhor Envio API respondeu status:', meRes.status);
          }
        } catch (meError) {
          console.warn('Erro ao consultar API Melhor Envio (usando fallback oficial):', meError);
        }
      }

      // Fallback robusto e instantâneo com Correios PAC e SEDEX
      const fallbackOptions = getFallbackShippingOptions(cleanDestCep, totalItemsCount, totalOrderValue);
      return res.status(200).json({
        success: true,
        source: 'contingencia_regional_brasil',
        originCep: MELHOR_ENVIO_ORIGIN_CEP,
        destinationCep: cleanDestCep,
        options: fallbackOptions
      });
    } catch (err: any) {
      console.error('Erro na rota de frete:', err);
      // Sempre retorna JSON válido com as opções de contingência para evitar quebra no front-end
      const fallbackOptions = getFallbackShippingOptions('13010001', 1, 97);
      return res.status(200).json({ 
        success: true, 
        source: 'contingencia_regional_brasil',
        options: fallbackOptions 
      });
    }
  });

  // Abel Chat AI Endpoint
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
  });

  app.post('/api/abel/chat', async (req, res) => {
    try {
      const { messages } = req.body;
      const recentMessages = (messages || []).slice(-6).map((m: any) => ({
        role: m.sender === 'abel' ? 'model' : 'user',
        parts: [{ text: m.text }]
      }));

      // Ensure the first content in the conversation has role 'user'
      let contents = recentMessages;
      while (contents.length > 0 && contents[0].role === 'model') {
        contents = contents.slice(1);
      }

      if (contents.length === 0) {
        return res.json({ reply: 'Olá! Sou o Abel, assistente do Mestre Abelheiro. Como posso te ajudar hoje na meliponicultura?' });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents,
        config: {
          systemInstruction: `Você é o Abel, o mestre criador experiente, carinhoso, acolhedor e especialista em abelhas nativas sem ferrão (Meliponíneos) do curso Mestre Abelheiro.
Sua missão é fazer o visitante se sentir acolhido, respeitado e seguro para iniciar ou aperfeiçoar seu meliponário.

DIRETRIZES FUNDAMENTAIS DE COMUNICAÇÃO:
1. Tom: Como o de um mentor e amigo sábio, paciente, que ama a natureza e compreende os medos de quem nunca mexeu com abelhas ou de quem já perdeu enxames.
2. Seja REALMENTE INFORMATIVO: Entregue conteúdo prático real nas respostas (ex: explique a diferença entre biologia de Jataí e Mandaçaia, a importância do sol matinal das 7h às 10h, como funciona a isca PET com garrafa de 2 litros envolta em jornal e lona preta, o segredo da vedação com fita crepe contra forídeos, plantas amigas como manjericão e amor-agarradinho).
3. Ao indicar um módulo, NUNCA apenas liste o número; SEMPRE explique COM EMPATIA POR QUE aquele módulo é ideal para a situação da pessoa e qual erro fatal ele ajuda a evitar (ex: no Módulo 5 explicamos como identificar discos claros maduros para não romper discos novos que atraem forídeos).
4. As abelhas sem ferrão não ferroam, são autônomas, exigem apenas 15 minutos de inspeção a cada duas semanas e podem ser criadas em sacadas, muros, quintais e sítios.
5. Quando oportuno, lembre que o pré-cadastro prioritário na nova turma garante condições especiais de lançamento e acesso imediato à comunidade de alunos.
6. Mantenha os textos bem organizados com parágrafos legíveis e acolhedores no celular.`
        }
      });

      res.json({ reply: response.text });
    } catch (error: any) {
      console.error('Abel chat error:', error);
      res.json({ reply: 'Estou à disposição para tirar qualquer dúvida sobre o Mestre Abelheiro! O que você gostaria de saber sobre as abelhas sem ferrão?' });
    }
  });

  // Serve the uploads directory directly to avoid Vite dev server issues with dynamically added files
  app.use('/uploads', express.static(uploadDir));

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });

  server.on('error', (err: any) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Retrying in 1s...`);
      setTimeout(() => {
        server.close();
        server.listen(PORT, '0.0.0.0');
      }, 1000);
    } else {
      console.error('Server error:', err);
    }
  });
}

startServer();
