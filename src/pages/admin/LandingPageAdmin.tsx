import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  saveTexts,
  getTexts,
  fetchTexts,
  subscribeToTexts,
  LandingTexts,
  DEFAULT_LANDING_IMAGES,
  defaultTexts,
} from '../../lib/landingStore';
import {
  Module,
  getStoredModules,
  saveStoredModule,
  subscribeCourseStore,
  syncWithFirestore,
} from '../../services/courseStore';
import { mockModules } from '../../data/mock';
import { uploadLandingImage, uploadLessonMedia } from '../../lib/uploadService';
import { auth, loginWithGoogle } from '../../lib/firebase';
import {
  Save,
  CheckCircle2,
  AlertTriangle,
  Link as LinkIcon,
  UploadCloud,
  Loader2,
  Image as ImageIcon,
  RotateCcw,
  Trash2,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';

interface FeedbackState {
  type: 'success' | 'warning' | 'error';
  message: string;
}

const FALLBACK_MODULE_COVERS = [
  DEFAULT_LANDING_IMAGES.blueprint,
  DEFAULT_LANDING_IMAGES.tower,
  DEFAULT_LANDING_IMAGES.advisory,
  DEFAULT_LANDING_IMAGES.residence,
  DEFAULT_LANDING_IMAGES.villa,
];

export default function LandingPageAdmin() {
  const [texts, setTexts] = useState<LandingTexts>(() => getTexts());
  const [modules, setModules] = useState<Module[]>(() => {
    const stored = getStoredModules();
    return stored.length > 0 ? stored : mockModules;
  });
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [firebaseEmail, setFirebaseEmail] = useState<string | null>(
    () => auth?.currentUser?.email?.toLowerCase() || null
  );
  const [connectingGoogle, setConnectingGoogle] = useState(false);

  const isFirebaseAdmin = firebaseEmail === 'jardimsecretonp@gmail.com';

  const heroImageInput = useRef<HTMLInputElement>(null);
  const bgVideoInput = useRef<HTMLInputElement>(null);
  const vslVideoInput = useRef<HTMLInputElement>(null);
  const vslCoverInput = useRef<HTMLInputElement>(null);
  const feature1Input = useRef<HTMLInputElement>(null);
  const feature2Input = useRef<HTMLInputElement>(null);
  const feature3Input = useRef<HTMLInputElement>(null);
  const instructorPhotoInput = useRef<HTMLInputElement>(null);
  const moduleFileInputs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    const unsubAuth = auth.onAuthStateChanged((u: any) => {
      setFirebaseEmail(u?.email ? String(u.email).toLowerCase().trim() : null);
    });

    fetchTexts()
      .then((fresh) => {
        if (fresh) setTexts(fresh);
      })
      .catch(() => {});

    const unsubTexts = subscribeToTexts((updated) => {
      setTexts(updated);
    });

    const unsubCourse = subscribeCourseStore(() => {
      const stored = getStoredModules();
      setModules(stored.length > 0 ? stored : mockModules);
    });
    syncWithFirestore();

    return () => {
      if (typeof unsubAuth === 'function') unsubAuth();
      unsubTexts();
      unsubCourse();
    };
  }, []);

  const handleConnectGoogle = async () => {
    setConnectingGoogle(true);
    try {
      const res = await loginWithGoogle();
      const signedEmail = res?.user?.email?.toLowerCase().trim() || null;
      if (signedEmail === 'jardimsecretonp@gmail.com') {
        setFirebaseEmail(signedEmail);
        showFeedback({
          type: 'success',
          message: 'Conta Google conectada ao Firebase! Agora as fotos enviadas vão direto para o Firebase Storage.',
        });
      } else if (signedEmail) {
        showFeedback({
          type: 'warning',
          message: `Você conectou com ${signedEmail}. Para gravar no Firebase Storage, conecte com jardimsecretonp@gmail.com.`,
        });
      }
    } catch (err: any) {
      showFeedback({
        type: 'error',
        message: 'Não foi possível abrir o login do Google (verifique se o navegador bloqueou o pop-up ou abra o app em uma nova aba).',
      });
    } finally {
      setConnectingGoogle(false);
    }
  };

  const showFeedback = (next: FeedbackState, durationMs = 7000) => {
    setFeedback(next);
    if (durationMs > 0) {
      window.setTimeout(() => {
        setFeedback((curr) => (curr === next ? null : curr));
      }, durationMs);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setTexts((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const persistTexts = async (nextTexts: LandingTexts, successMsg: string, storageWarning?: string) => {
    setTexts(nextTexts);
    try {
      await saveTexts(nextTexts);
      if (storageWarning) {
        const hint = !isFirebaseAdmin
          ? 'Clique em "Conectar conta Google" acima (com jardimsecretonp@gmail.com) para que as próximas fotos sejam gravadas direto no Firebase Storage.'
          : `Detalhe do Firebase Storage: ${storageWarning}`;
        showFeedback(
          {
            type: 'warning',
            message: `${successMsg} (Salva temporariamente no servidor local porque o Firebase Storage exige sua conta Google conectada.) ${hint}`,
          },
          12000
        );
      } else {
        showFeedback({ type: 'success', message: successMsg }, 6000);
      }
    } catch (err: any) {
      console.error('Erro ao salvar no Firestore:', err);
      showFeedback(
        {
          type: 'error',
          message: `Erro ao sincronizar com o banco de dados (Firestore): ${err?.message || 'Verifique a conexão e as regras.'}`,
        },
        10000
      );
    }
  };

  const handleImageSlotUpload = async (
    file: File,
    slotKey: string,
    label: string,
    buildNextTexts: (current: LandingTexts, url: string) => LandingTexts
  ) => {
    setUploadingSlot(slotKey);
    try {
      const result = await uploadLandingImage(file, 'images/landing');
      const updated = buildNextTexts(texts, result.url);
      await persistTexts(
        updated,
        result.provider === 'firebase_storage'
          ? `${label} enviada para o Firebase Storage e atualizada na Landing Page.`
          : `${label} atualizada na Landing Page.`,
        result.storageError
      );
    } catch (error: any) {
      console.error('Upload error:', error);
      showFeedback(
        {
          type: 'error',
          message: `Não foi possível enviar ${label.toLowerCase()}: ${error?.message || 'Falha inesperada.'}`,
        },
        9000
      );
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleModuleCoverUpload = async (file: File, mod: Module, index: number) => {
    const slotKey = `module-${mod.id}`;
    setUploadingSlot(slotKey);
    try {
      const result = await uploadLandingImage(file, 'images/landing');
      const order = typeof mod.order === 'number' && !isNaN(mod.order) ? mod.order : index + 1;
      const mKey = mod.id.startsWith('mod-') ? mod.id.replace('mod-', 'm') : `m${order}`;
      const modKey = mod.id.startsWith('m') && !mod.id.startsWith('mod-') ? mod.id.replace(/^m/, 'mod-') : `mod-${order}`;

      const updatedTexts: LandingTexts = {
        ...texts,
        moduleCovers: {
          ...(texts.moduleCovers || {}),
          [mod.id]: result.url,
          [mKey]: result.url,
          [modKey]: result.url,
          [String(order)]: result.url,
        },
      };

      // Sync both config/main AND modules/{id} so LandingPageAdmin & ModulesAdmin never conflict
      await saveStoredModule({
        ...mod,
        salesCoverUrl: result.url,
      });

      await persistTexts(
        updatedTexts,
        result.provider === 'firebase_storage'
          ? `Capa do Módulo ${order} enviada para o Firebase Storage e atualizada na Landing Page.`
          : `Capa do Módulo ${order} atualizada na Landing Page.`,
        result.storageError
      );
    } catch (error: any) {
      console.error('Module cover upload error:', error);
      showFeedback(
        {
          type: 'error',
          message: `Erro ao enviar capa do módulo: ${error?.message || 'Falha inesperada.'}`,
        },
        9000
      );
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleModuleCoverUrlChange = async (mod: Module, index: number, newUrl: string) => {
    const order = typeof mod.order === 'number' && !isNaN(mod.order) ? mod.order : index + 1;
    const mKey = mod.id.startsWith('mod-') ? mod.id.replace('mod-', 'm') : `m${order}`;
    const modKey = mod.id.startsWith('m') && !mod.id.startsWith('mod-') ? mod.id.replace(/^m/, 'mod-') : `mod-${order}`;

    const updatedTexts: LandingTexts = {
      ...texts,
      moduleCovers: {
        ...(texts.moduleCovers || {}),
        [mod.id]: newUrl,
        [mKey]: newUrl,
        [modKey]: newUrl,
        [String(order)]: newUrl,
      },
    };
    setTexts(updatedTexts);
  };

  const handleResetModuleCover = async (mod: Module, index: number) => {
    const order = typeof mod.order === 'number' && !isNaN(mod.order) ? mod.order : index + 1;
    const fallbackUrl =
      defaultTexts.moduleCovers?.[`mod-${order}`] ||
      FALLBACK_MODULE_COVERS[index % FALLBACK_MODULE_COVERS.length];
    const mKey = mod.id.startsWith('mod-') ? mod.id.replace('mod-', 'm') : `m${order}`;
    const modKey = mod.id.startsWith('m') && !mod.id.startsWith('mod-') ? mod.id.replace(/^m/, 'mod-') : `mod-${order}`;

    const updatedTexts: LandingTexts = {
      ...texts,
      moduleCovers: {
        ...(texts.moduleCovers || {}),
        [mod.id]: fallbackUrl,
        [mKey]: fallbackUrl,
        [modKey]: fallbackUrl,
        [String(order)]: fallbackUrl,
      },
    };

    await saveStoredModule({
      ...mod,
      salesCoverUrl: '',
    });

    await persistTexts(updatedTexts, `Capa do Módulo ${order} restaurada para o padrão.`);
  };

  const handleVideoUpload = async (file: File, type: 'bg' | 'vsl') => {
    const slotKey = `video-${type}`;
    setUploadingSlot(slotKey);
    setUploadProgress((prev) => ({ ...prev, [type]: 0 }));
    try {
      const url = await uploadLessonMedia(file, 'videos', (pct) => {
        setUploadProgress((prev) => ({ ...prev, [type]: pct }));
      });
      const updated: LandingTexts =
        type === 'bg' ? { ...texts, videoBackgroundUrl: url } : { ...texts, vslVideoUrl: url };
      await persistTexts(
        updated,
        type === 'bg'
          ? 'Vídeo do topo atualizado e salvo na Landing Page.'
          : 'Vídeo de apresentação (VSL) atualizado e salvo na Landing Page.'
      );
    } catch (err: any) {
      showFeedback(
        {
          type: 'error',
          message: `Erro ao enviar vídeo: ${err?.message || 'Tente novamente ou cole o link direto do MP4.'}`,
        },
        9000
      );
    } finally {
      setUploadingSlot(null);
      setUploadProgress((prev) => {
        const next = { ...prev };
        delete next[type];
        return next;
      });
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Also sync any manually typed module cover URLs to modules collection
      const covers = texts.moduleCovers || {};
      await Promise.all(
        modules.map(async (mod, idx) => {
          const order = typeof mod.order === 'number' && !isNaN(mod.order) ? mod.order : idx + 1;
          const cover =
            covers[mod.id] ||
            covers[`m${order}`] ||
            covers[`mod-${order}`] ||
            covers[String(order)];
          if (cover && cover !== mod.salesCoverUrl) {
            await saveStoredModule({ ...mod, salesCoverUrl: cover });
          }
        })
      );

      await saveTexts(texts);
      showFeedback(
        {
          type: 'success',
          message: 'Todas as alterações foram salvas e sincronizadas com a Landing Page.',
        },
        6000
      );
    } catch (error: any) {
      console.error(error);
      showFeedback(
        {
          type: 'error',
          message: `Erro ao salvar configurações no banco de dados: ${error?.message || 'Falha inesperada.'}`,
        },
        9000
      );
    } finally {
      setIsSaving(false);
    }
  };

  const getCurrentModuleCover = (mod: Module, index: number): string => {
    const order = typeof mod.order === 'number' && !isNaN(mod.order) ? mod.order : index + 1;
    const covers = texts.moduleCovers || {};
    return (
      covers[mod.id] ||
      covers[`m${order}`] ||
      covers[`mod-${order}`] ||
      covers[String(order)] ||
      mod.salesCoverUrl ||
      mod.thumbnail ||
      FALLBACK_MODULE_COVERS[index % FALLBACK_MODULE_COVERS.length]
    );
  };

  const featureSlots: Array<{
    num: 1 | 2 | 3;
    title: string;
    subtitle: string;
    field: 'feature1CoverUrl' | 'feature2CoverUrl' | 'feature3CoverUrl';
    inputRef: React.RefObject<HTMLInputElement>;
  }> = [
    {
      num: 1,
      title: 'Etapa 01 — Captação com exclusividade',
      subtitle: 'Imagem opcional exibida no topo do card da Etapa 01.',
      field: 'feature1CoverUrl',
      inputRef: feature1Input,
    },
    {
      num: 2,
      title: 'Etapa 02 — Visitas que geram proposta',
      subtitle: 'Imagem opcional exibida no topo do card da Etapa 02.',
      field: 'feature2CoverUrl',
      inputRef: feature2Input,
    },
    {
      num: 3,
      title: 'Etapa 03 — Do sinal ao registro em cartório',
      subtitle: 'Imagem opcional exibida no topo do card da Etapa 03.',
      field: 'feature3CoverUrl',
      inputRef: feature3Input,
    },
  ];

  return (
    <div className="max-w-5xl pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Editar Landing Page</h1>
          <p className="text-sm text-slate-500 mt-1">
            Altere fotos, capas dos módulos, textos e preços da página principal do Mestre Alto Padrão.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            Ver Landing Page
          </Link>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-2 bg-[#0F2942] hover:bg-[#173B5E] text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 shadow-sm cursor-pointer"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isSaving ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </div>
      </div>

      {/* Prompt de conexão Google quando logado apenas via e-mail/senha local */}
      {!isFirebaseAdmin && (
        <div className="mb-6 p-4 sm:p-5 rounded-2xl border border-[#0F2942]/20 bg-[#0F2942]/[0.04] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#0F2942] shrink-0 mt-0.5" />
            <div className="text-sm text-slate-700 leading-relaxed">
              <p className="font-semibold text-slate-900">
                Conecte sua conta Google para enviar fotos direto ao Firebase Storage
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Como você entrou usando a senha local, clique ao lado para autenticar <strong>jardimsecretonp@gmail.com</strong> no Firebase antes de subir suas fotos.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleConnectGoogle}
            disabled={connectingGoogle}
            className="inline-flex items-center justify-center gap-2 bg-[#0F2942] hover:bg-[#173B5E] text-white px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50 shrink-0 cursor-pointer whitespace-nowrap"
          >
            {connectingGoogle ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {connectingGoogle ? 'Conectando...' : 'Conectar conta Google'}
          </button>
        </div>
      )}

      {/* Actionable Feedback Banner */}
      {feedback && (
        <div
          className={`mb-6 p-4 rounded-xl border flex items-start gap-3 text-sm leading-relaxed ${
            feedback.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : feedback.type === 'warning'
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
          ) : (
            <AlertTriangle
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                feedback.type === 'error' ? 'text-red-600' : 'text-amber-600'
              }`}
            />
          )}
          <span className="font-medium">{feedback.message}</span>
        </div>
      )}

      {/* 1. FOTO PRINCIPAL DO TOPO (HERO) */}
      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-8 shadow-sm">
        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/70">
          <h2 className="font-bold text-slate-900">Foto Principal do Topo (Hero)</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Imagem em destaque exibida na primeira dobra da página principal (proporção horizontal 4:3 ou 16:10).
          </p>
        </div>
        <div className="p-6 grid md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-6">
            <div className="aspect-[16/10] w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <img
                src={texts.heroImageUrl || DEFAULT_LANDING_IMAGES.hero}
                alt="Prévia da foto principal do topo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="md:col-span-6 space-y-4">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => heroImageInput.current?.click()}
                disabled={uploadingSlot === 'hero'}
                className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#0F2942] hover:bg-[#173B5E] text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
              >
                {uploadingSlot === 'hero' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <UploadCloud className="w-4 h-4" />
                )}
                {uploadingSlot === 'hero' ? 'Enviando foto...' : 'Enviar Nova Foto'}
              </button>
              <button
                type="button"
                onClick={() =>
                  persistTexts(
                    { ...texts, heroImageUrl: DEFAULT_LANDING_IMAGES.hero },
                    'Foto principal restaurada para o padrão.'
                  )
                }
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-medium transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Padrão
              </button>
            </div>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              ref={heroImageInput}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) {
                  handleImageSlotUpload(file, 'hero', 'Foto principal do topo', (curr, url) => ({
                    ...curr,
                    heroImageUrl: url,
                  }));
                }
              }}
            />
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Ou cole o link direto da imagem
              </label>
              <div className="relative">
                <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  name="heroImageUrl"
                  value={texts.heroImageUrl || ''}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
                />
              </div>
              {texts.videoBackgroundUrl && (
                <p className="text-xs text-amber-700 mt-2">
                  Obs.: existe um vídeo de fundo configurado na seção de vídeos abaixo — enquanto ele estiver preenchido, o vídeo substitui esta foto no topo.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. CAPAS DOS MÓDULOS (CARROSSEL NETFLIX) */}
      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-8 shadow-sm">
        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/70">
          <h2 className="font-bold text-slate-900">Capas dos Módulos (Carrossel Estilo Netflix)</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Carregue imagens verticais (proporção 3:4). As alterações atualizam automaticamente a Landing Page e o cadastro de módulos.
          </p>
        </div>
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {modules.map((mod, idx) => {
            const cover = getCurrentModuleCover(mod, idx);
            const isUploading = uploadingSlot === `module-${mod.id}`;
            return (
              <div
                key={mod.id}
                className="p-4 border border-slate-200 rounded-xl bg-slate-50/50 flex flex-col gap-3"
              >
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                    Módulo {String(mod.order || idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-bold text-sm text-slate-900 line-clamp-1 mt-0.5">
                    {mod.title.includes('—')
                      ? mod.title.split('—').slice(1).join('—').trim()
                      : mod.title}
                  </h3>
                </div>

                <div className="w-full aspect-[3/4] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img
                    src={cover}
                    alt={mod.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => moduleFileInputs.current[mod.id]?.click()}
                    disabled={isUploading}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-[#0F2942] hover:bg-[#173B5E] text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {isUploading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ImageIcon className="w-3.5 h-3.5" />
                    )}
                    {isUploading ? 'Enviando...' : 'Mudar Capa'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResetModuleCover(mod, idx)}
                    title="Restaurar capa padrão"
                    className="px-2.5 py-2 border border-slate-300 bg-white hover:bg-slate-100 text-slate-600 rounded-lg transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  ref={(el) => {
                    moduleFileInputs.current[mod.id] = el;
                  }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) handleModuleCoverUpload(file, mod, idx);
                  }}
                />

                <input
                  type="text"
                  value={cover}
                  onChange={(e) => handleModuleCoverUrlChange(mod, idx, e.target.value)}
                  placeholder="https://..."
                  aria-label={`URL da capa do ${mod.title}`}
                  className="w-full px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. MENTOR (WILLIAM BALDUINO) */}
      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-8 shadow-sm">
        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/70">
          <h2 className="font-bold text-slate-900">Seção do Mentor (William Balduino)</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Personalize a foto, cargo, biografia e números de autoridade exibidos na Landing Page.
          </p>
        </div>
        <div className="p-6 space-y-6">
          <div className="grid md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-4 space-y-3">
              <label className="block text-sm font-semibold text-slate-800">Foto do Mentor</label>
              <div className="w-full aspect-[4/5] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <img
                  src={texts.instructorPhotoUrl || DEFAULT_LANDING_IMAGES.instructor}
                  alt={texts.instructorName || 'William Balduino'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => instructorPhotoInput.current?.click()}
                  disabled={uploadingSlot === 'instructor'}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 bg-[#0F2942] hover:bg-[#173B5E] text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {uploadingSlot === 'instructor' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ImageIcon className="w-4 h-4" />
                  )}
                  {uploadingSlot === 'instructor' ? 'Enviando...' : 'Mudar Foto'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    persistTexts(
                      { ...texts, instructorPhotoUrl: DEFAULT_LANDING_IMAGES.instructor },
                      'Foto do mentor restaurada para o padrão.'
                    )
                  }
                  title="Restaurar foto padrão"
                  className="px-3 py-2.5 border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 rounded-xl transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={instructorPhotoInput}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) {
                    handleImageSlotUpload(file, 'instructor', 'Foto do mentor', (curr, url) => ({
                      ...curr,
                      instructorPhotoUrl: url,
                    }));
                  }
                }}
              />
              <input
                type="text"
                name="instructorPhotoUrl"
                value={texts.instructorPhotoUrl || ''}
                onChange={handleChange}
                placeholder="Ou cole o link da foto..."
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
              />
            </div>

            <div className="md:col-span-8 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Mentor</label>
                  <input
                    type="text"
                    name="instructorName"
                    value={texts.instructorName || ''}
                    onChange={handleChange}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Título / Cargo</label>
                  <input
                    type="text"
                    name="instructorTitle"
                    value={texts.instructorTitle || ''}
                    onChange={handleChange}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Biografia (Parágrafo 1)</label>
                <textarea
                  name="instructorBio"
                  value={texts.instructorBio || ''}
                  onChange={handleChange}
                  rows={3}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Biografia (Parágrafo 2)</label>
                <textarea
                  name="instructorBio2"
                  value={texts.instructorBio2 || ''}
                  onChange={handleChange}
                  rows={2}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-600">Destaque 1</label>
                  <input
                    type="text"
                    name="instructorStat1Number"
                    value={texts.instructorStat1Number || ''}
                    onChange={handleChange}
                    placeholder="+10 anos"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
                  />
                  <input
                    type="text"
                    name="instructorStat1Label"
                    value={texts.instructorStat1Label || ''}
                    onChange={handleChange}
                    placeholder="de atuação prática"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-600">Destaque 2</label>
                  <input
                    type="text"
                    name="instructorStat2Number"
                    value={texts.instructorStat2Number || ''}
                    onChange={handleChange}
                    placeholder="9 módulos"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
                  />
                  <input
                    type="text"
                    name="instructorStat2Label"
                    value={texts.instructorStat2Label || ''}
                    onChange={handleChange}
                    placeholder="do atendimento ao cartório"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. METODOLOGIA: CAPA/VÍDEO VSL & 3 ETAPAS */}
      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-8 shadow-sm">
        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/70">
          <h2 className="font-bold text-slate-900">Fotos e Vídeos da Seção Metodologia</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Personalize a capa da apresentação do método, vídeo opcional e fotos dos 3 cards das etapas.
          </p>
        </div>
        <div className="p-6 space-y-8">
          {/* VSL Poster + Video */}
          <div className="grid md:grid-cols-12 gap-6 items-start pb-8 border-b border-slate-200">
            <div className="md:col-span-5 space-y-3">
              <label className="block text-sm font-semibold text-slate-800">
                Imagem da Apresentação (Capa do Vídeo)
              </label>
              <div className="aspect-video w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <img
                  src={texts.vslCoverUrl || DEFAULT_LANDING_IMAGES.advisory}
                  alt="Capa da metodologia"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => vslCoverInput.current?.click()}
                  disabled={uploadingSlot === 'vslCover'}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 bg-[#0F2942] hover:bg-[#173B5E] text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {uploadingSlot === 'vslCover' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ImageIcon className="w-4 h-4" />
                  )}
                  {uploadingSlot === 'vslCover' ? 'Enviando...' : 'Mudar Capa'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    persistTexts(
                      { ...texts, vslCoverUrl: DEFAULT_LANDING_IMAGES.advisory },
                      'Capa da metodologia restaurada para o padrão.'
                    )
                  }
                  title="Restaurar padrão"
                  className="px-3 py-2.5 border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 rounded-xl transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={vslCoverInput}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) {
                    handleImageSlotUpload(file, 'vslCover', 'Capa da metodologia', (curr, url) => ({
                      ...curr,
                      vslCoverUrl: url,
                    }));
                  }
                }}
              />
              <input
                type="text"
                name="vslCoverUrl"
                value={texts.vslCoverUrl || ''}
                onChange={handleChange}
                placeholder="Ou cole o link da capa..."
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
              />
            </div>

            <div className="md:col-span-7 space-y-5">
              {/* VSL Video */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                <label className="block text-sm font-semibold text-slate-800">
                  Vídeo de Apresentação do Método (Opcional — MP4)
                </label>
                <button
                  type="button"
                  onClick={() => vslVideoInput.current?.click()}
                  disabled={uploadingSlot === 'video-vsl'}
                  className="w-full py-2.5 px-4 border border-dashed border-slate-300 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {uploadingSlot === 'video-vsl' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <UploadCloud className="w-4 h-4" />
                  )}
                  {uploadingSlot === 'video-vsl'
                    ? `Enviando vídeo (${uploadProgress['vsl'] || 0}%)...`
                    : 'Enviar Vídeo MP4 do Computador'}
                </button>
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  className="hidden"
                  ref={vslVideoInput}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) handleVideoUpload(file, 'vsl');
                  }}
                />
                <input
                  type="text"
                  name="vslVideoUrl"
                  value={texts.vslVideoUrl || ''}
                  onChange={handleChange}
                  placeholder="Ou cole o link direto do vídeo (https://...mp4)"
                  className="w-full px-3.5 py-2 border border-slate-300 bg-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
                />
              </div>

              {/* Hero Background Video */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                <label className="block text-sm font-semibold text-slate-800">
                  Vídeo no Quadro do Topo (Opcional — substitui a foto principal)
                </label>
                <button
                  type="button"
                  onClick={() => bgVideoInput.current?.click()}
                  disabled={uploadingSlot === 'video-bg'}
                  className="w-full py-2.5 px-4 border border-dashed border-slate-300 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {uploadingSlot === 'video-bg' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <UploadCloud className="w-4 h-4" />
                  )}
                  {uploadingSlot === 'video-bg'
                    ? `Enviando vídeo (${uploadProgress['bg'] || 0}%)...`
                    : 'Enviar Vídeo MP4 para o Topo'}
                </button>
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  className="hidden"
                  ref={bgVideoInput}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) handleVideoUpload(file, 'bg');
                  }}
                />
                <input
                  type="text"
                  name="videoBackgroundUrl"
                  value={texts.videoBackgroundUrl || ''}
                  onChange={handleChange}
                  placeholder="Deixe vazio para exibir a Foto Principal do Topo"
                  className="w-full px-3.5 py-2 border border-slate-300 bg-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
                />
              </div>
            </div>
          </div>

          {/* 3 Etapas da Metodologia */}
          <div>
            <h3 className="font-bold text-slate-900 mb-1">Fotos das 3 Etapas da Metodologia (Opcional)</h3>
            <p className="text-sm text-slate-500 mb-4">
              Adicione imagens horizontais (16:9) para ilustrar os 3 cards de etapas abaixo do vídeo.
            </p>
            <div className="grid md:grid-cols-3 gap-5">
              {featureSlots.map((slot) => {
                const value = texts[slot.field] || '';
                const isUploading = uploadingSlot === `feature-${slot.num}`;
                return (
                  <div
                    key={slot.num}
                    className="p-4 border border-slate-200 rounded-xl bg-slate-50/50 flex flex-col gap-3"
                  >
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{slot.title}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">{slot.subtitle}</p>
                    </div>

                    {value ? (
                      <div className="w-full aspect-[16/9] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                        <img
                          src={value}
                          alt={slot.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-full aspect-[16/9] rounded-lg border border-dashed border-slate-300 bg-white flex items-center justify-center text-xs text-slate-400">
                        Sem imagem definida
                      </div>
                    )}

                    <div className="flex gap-2 mt-auto">
                      <button
                        type="button"
                        onClick={() => slot.inputRef.current?.click()}
                        disabled={isUploading}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {isUploading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <ImageIcon className="w-3.5 h-3.5" />
                        )}
                        {isUploading ? 'Enviando...' : value ? 'Trocar Foto' : 'Enviar Foto'}
                      </button>
                      {value && (
                        <button
                          type="button"
                          onClick={() =>
                            persistTexts(
                              { ...texts, [slot.field]: '' },
                              `Imagem da Etapa 0${slot.num} removida.`
                            )
                          }
                          title="Remover foto"
                          className="px-2.5 py-2 border border-slate-300 bg-white hover:bg-red-50 hover:text-red-600 text-slate-500 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      ref={slot.inputRef}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) {
                          handleImageSlotUpload(
                            file,
                            `feature-${slot.num}`,
                            `Foto da Etapa 0${slot.num}`,
                            (curr, url) => ({
                              ...curr,
                              [slot.field]: url,
                            })
                          );
                        }
                      }}
                    />

                    <input
                      type="text"
                      name={slot.field}
                      value={value}
                      onChange={handleChange}
                      placeholder="Ou cole a URL da imagem..."
                      className="w-full px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. TEXTOS PRINCIPAIS */}
      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-8 shadow-sm">
        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/70">
          <h2 className="font-bold text-slate-900">Textos Principais da Página</h2>
        </div>
        <div className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Headline Principal (Topo da Página)
            </label>
            <input
              type="text"
              name="heroLeadTitle"
              value={texts.heroLeadTitle || ''}
              placeholder="Ex: Pare de depender da sorte. Domine o método completo da corretagem de alto padrão."
              onChange={handleChange}
              className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Subheadline Principal (Topo da Página)
            </label>
            <textarea
              name="heroLeadSubtitle"
              value={texts.heroLeadSubtitle || ''}
              onChange={handleChange}
              rows={3}
              className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Texto do Botão Principal (CTA)
            </label>
            <input
              type="text"
              name="ctaText"
              value={texts.ctaText || ''}
              onChange={handleChange}
              className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
            />
          </div>
          <div className="grid md:grid-cols-2 gap-5 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Título da Seção Metodologia
              </label>
              <input
                type="text"
                name="heroTitle"
                value={texts.heroTitle || ''}
                onChange={handleChange}
                className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Descrição da Seção Metodologia
              </label>
              <textarea
                name="heroSubtitle"
                value={texts.heroSubtitle || ''}
                onChange={handleChange}
                rows={2}
                className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6. PREÇOS & OFERTA */}
      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-8 shadow-sm">
        <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/70">
          <h2 className="font-bold text-slate-900">Preços & Oferta</h2>
        </div>
        <div className="p-6 grid md:grid-cols-3 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Preço Antigo (De)</label>
            <input
              type="text"
              name="priceDe"
              value={texts.priceDe || ''}
              onChange={handleChange}
              className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Preço Parcelado (12x de)</label>
            <input
              type="text"
              name="pricePor"
              value={texts.pricePor || ''}
              onChange={handleChange}
              className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Preço à Vista</label>
            <input
              type="text"
              name="priceAvista"
              value={texts.priceAvista || ''}
              onChange={handleChange}
              className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2942]/20 focus:border-[#0F2942]"
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center gap-2 bg-[#0F2942] hover:bg-[#173B5E] text-white px-7 py-3 rounded-xl font-semibold text-sm transition-colors disabled:opacity-50 shadow-md cursor-pointer"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isSaving ? 'Salvando...' : 'Salvar Todas as Alterações'}
        </button>
      </div>
    </div>
  );
}
