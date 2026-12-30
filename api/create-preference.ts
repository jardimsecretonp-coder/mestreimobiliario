import { MercadoPagoConfig, Preference } from 'mercadopago';

export default async function handler(req: any, res: any) {
  // Configuração de CORS para garantir que funciona no frontend
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const mpClient = new MercadoPagoConfig({ 
      accessToken: process.env.MP_ACCESS_TOKEN || 'TEST-0000000000000000-000000-00000000000000000000000000000000-000000000'
    });

    const preference = new Preference(mpClient);
    
    // Fallback origin if missing
    const origin = req.headers.origin || (req.headers.host ? `https://${req.headers.host}` : 'https://www.mestrealtopadrao.com.br');
    
    const result = await preference.create({
      body: {
        items: [
          {
            id: "curso-mestre-alto-padrao",
            title: "Curso Mestre Alto Padrão Completo",
            quantity: 1,
            unit_price: 97.00
          }
        ],
        payment_methods: {
          excluded_payment_methods: [],
          excluded_payment_types: [
            {
              id: "ticket" // Remove boletos, mas mantém PIX (bank_transfer) e Cartões
            }
          ],
          installments: 12
        },
        back_urls: {
          success: `${origin}/cadastro-sucesso`,
          failure: `${origin}/`,
          pending: `${origin}/`
        },
        auto_return: "approved"
      }
    });
    
    res.status(200).json({ id: result.id, init_point: result.init_point });
  } catch (error) {
    console.error("Error creating preference:", error);
    res.status(500).json({ error: 'Falha ao criar pagamento' });
  }
}
