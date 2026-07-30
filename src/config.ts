/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface EventConfig {
  eventName: string;
  artistName: string;
  headline: string;
  subHeadline: string;
  description: string;
  dateStr: string;
  shortDateStr: string;
  timeStr: string;
  locationName: string;
  addressStr: string;
  googleMapsUrl: string;
  
  // WhatsApp & Sales
  whatsappNumber: string;
  whatsappMessageTemplate: string; // Message template
  whatsappButtonText: string;
  whatsappSubtext: string;
  
  // Policies (Configurable)
  ageRestriction: string | null;
  paymentMethods: string | null;
  cancellationPolicy: string | null;
  
  // Batch details (Configurable)
  salesActive: boolean;
  batchName: string | null;       // e.g., "1º Lote" or null
  batchPrice: string | null;      // e.g., "R$ 40" or null
  quantityRemaining: number | null; // e.g., 15 or null (if null, does not show scarcity phrases)
  
  // Countdown
  countdownTargetIso: string;    // ISO string for target date, e.g. "2026-08-01T22:00:00-03:00"
  countdownTimezone: string;    // timezone label, e.g. "America/Sao_Paulo"
  
  // Assets
  logoUrl?: string;             // Custom logo image link (optional)
  heroBgUrl: string;
  djPhotoUrl: string;
  videoPlaceholderUrl: string;
  videoUrl: string;             // Artist video url (e.g. mp4) or placeholder
  venuePhotos: Array<{ url: string; caption: string }>;
  
  // Tracking
  metaPixelId: string;          // e.g., "PIXEL-ID-HERE"
  gaMeasurementId: string;      // e.g., "G-XXXXXX"
  
  // Social links
  instagramUrl: string;
  facebookUrl: string;
}

export const CONFIG: EventConfig = {
  eventName: "La Torre Rardicóri",
  artistName: "DJ Zóio",
  headline: "DJ ZÓIO — ÚLTIMO SHOW NO BRASIL",
  subHeadline: "Antes de iniciar sua primeira turnê internacional, DJ Zóio comanda sua festa oficial de despedida do Brasil no La Torre Sport Bar.",
  description: "A noite mais intensa e rardicóri do ano em Curitiba. O último set do mestre DJ Zóio antes da turnê na Europa.",
  dateStr: "Sábado, 15 de agosto de 2026",
  shortDateStr: "15/08",
  timeStr: "Abertura da casa às 22h",
  locationName: "La Torre Sport Bar",
  addressStr: "Av. Vicente Machado, 770 — Batel, Curitiba — PR",
  googleMapsUrl: "https://maps.google.com/?q=La+Torre+Sport+Bar+Av.+Vicente+Machado+770+Batel+Curitiba+PR",
  
  whatsappNumber: "+5541996602235",
  whatsappMessageTemplate: "Olá! Vim pela página do La Torre Rardicóri e quero garantir meu ingresso. Pode me passar os lotes disponíveis?",
  whatsappButtonText: "GARANTIR MEU INGRESSO",
  whatsappSubtext: "Sem cadastro. Atendimento direto pelo WhatsApp.",
  
  // Configure batch information here
  salesActive: true,
  batchName: "1º Lote Geral",
  batchPrice: "R$ 40,00",
  quantityRemaining: null, // Set to a number to show a clean remaining ticket indicator. If null, no false scarcity indicators will be shown.
  
  // Exact date/time: Sábado, 15/08/2026 às 22:00 America/Sao_Paulo (UTC -3)
  countdownTargetIso: "2026-08-15T22:00:00-03:00",
  countdownTimezone: "America/Sao_Paulo",
  
  // Premium Nightclub visual references
  // Todas as imagens e o vídeo abaixo são carregados de arquivos locais em /public/media.
  // Basta subir o arquivo com o MESMO NOME no repositório (pasta public/media/images ou public/media/videos)
  // que ele aparece automaticamente no site publicado. Veja public/media/README.md para instruções detalhadas.
  logoUrl: "", // Opcional: suba public/media/images/logo.png e troque para "/media/images/logo.png"
  heroBgUrl: "/media/images/hero-bg.jpg",
  djPhotoUrl: "/media/images/dj-photo.jpg",
  videoPlaceholderUrl: "/media/images/video-placeholder.jpg",

  // =========================================================================
  // COMO E ONDE COLOCAR O VÍDEO DO ARTISTA:
  // 1. Arquivo local (.mp4): Suba seu vídeo para public/media/videos/artist-video.mp4
  //    e use: videoUrl: "/media/videos/artist-video.mp4"
  // 2. Link do YouTube ou Shorts: videoUrl: "https://www.youtube.com/watch?v=XYZ..." ou "https://youtube.com/shorts/XYZ..."
  // 3. Link do Instagram Reel: videoUrl: "https://www.instagram.com/reel/XYZ..."
  // 4. Link direto MP4 da web: videoUrl: "https://meusite.com/video.mp4"
  // =========================================================================
  videoUrl: "/media/videos/artist-video.mp4",

  venuePhotos: [
    {
      url: "/media/images/fachada.png",
      caption: "Nosso Bar Premium"
    },
    {
      url: "/media/images/fora.png",
      caption: "Ambiente Confortável no Batel"
    },
    {
      url: "/media/images/drink.png",
      caption: "Coquetelaria e Bebidas Selecionadas"
    },
    {
      url: "/media/images/salao.png",
      caption: "Pista de Dança com Sistema de Som de Alta Fidelidade"
    }
  ],

  // Configurable event policies (Can be changed or set to null by owner)
  ageRestriction: "Entrada permitida somente para maiores de 18 anos. Obrigatória apresentação de documento oficial físico com foto na portaria.",
  paymentMethods: "Pix (chave enviada no atendimento do WhatsApp) ou cartão diretamente com nossos operadores.",
  cancellationPolicy: "Cancelamento garantido em até 7 dias após a compra, desde que solicitado até 48 horas antes da abertura do evento.",
  
  // Analytics IDs (Leave empty if not setup, script will check and load safely)
  metaPixelId: "900190973124505", // Meta Pixel Account ID
  gaMeasurementId: "", // Owner can insert e.g. "G-XXXXXXXXXX"
  
  instagramUrl: "https://https://www.instagram.com/latorresportbar/", // Replace with real La Torre instagram
  facebookUrl: "https://facebook.com",
};
