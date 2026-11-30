import React, { useState, useEffect, useRef } from 'react';
import { saveTexts, getTexts, fetchTexts, subscribeToTexts, LandingTexts } from '../../lib/landingStore';
import { storage } from '../../lib/firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { uploadLessonMedia, compressImageToDataUrl } from '../../lib/uploadService';
import { Save, CheckCircle2, Link as LinkIcon, UploadCloud, Loader2, Image as ImageIcon } from 'lucide-react';
import { mockModules } from '../../data/mock';

export default function LandingPageAdmin() {
  const [texts, setTexts] = useState<LandingTexts | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  
  const [isUploadingBg, setIsUploadingBg] = useState(false);
  const [isUploadingVsl, setIsUploadingVsl] = useState(false);
  const [isUploadingScroll, setIsUploadingScroll] = useState(false);
  const [uploadingModuleId, setUploadingModuleId] = useState<string | null>(null);
  const moduleFileInputs = useRef<{ [key: string]: HTMLInputElement | null }>({});
  
  const bgFileInput = useRef<HTMLInputElement>(null);
  const vslFileInput = useRef<HTMLInputElement>(null);
  const scrollVideoInput = useRef<HTMLInputElement>(null);
  const vslCoverInput = useRef<HTMLInputElement>(null);
  const feature1Input = useRef<HTMLInputElement>(null);
  const feature2Input = useRef<HTMLInputElement>(null);
  const feature3Input = useRef<HTMLInputElement>(null);
  const instructorPhotoInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTexts(getTexts());
    const unsubscribe = subscribeToTexts(setTexts);
    return () => unsubscribe();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!texts) return;
    setTexts({ ...texts, [e.target.name]: e.target.value });
  };

  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});

  const handleFileUpload = (file: File, type: string) => {
    if (!texts) return;
    
    if (type === 'bg') setIsUploadingBg(true);
    else if (type === 'vsl') setIsUploadingVsl(true);
    else if (type === 'scroll') setIsUploadingScroll(true);
    
    // Generate unique filename
    const ext = file.name.split('.').pop();
    const fileName = `videos/${type}-${Date.now()}.${ext}`;
    const storageRef = ref(storage, fileName);
    
    const uploadTask = uploadBytesResumable(storageRef, file);
    
    uploadTask.on('state_changed', 
      (snapshot) => {
        const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        setUploadProgress(prev => ({ ...prev, [type]: progress }));
      }, 
      (error) => {
        console.error("Upload error:", error);
        setSaveMessage('Erro ao enviar vídeo (verifique as permissões do Firebase Storage).');
        if (type === 'bg') setIsUploadingBg(false);
        else if (type === 'vsl') setIsUploadingVsl(false);
        else if (type === 'scroll') setIsUploadingScroll(false);
        setTimeout(() => setSaveMessage(''), 5000);
      }, 
      async () => {
        try {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          let newTexts: LandingTexts;
          if (type === 'bg') {
            newTexts = { ...texts, videoBackgroundUrl: downloadURL };
          } else if (type === 'vsl') {
            newTexts = { ...texts, vslVideoUrl: downloadURL };
          } else if (type === 'scroll') {
            newTexts = { ...texts, scrollVideoUrl: downloadURL };
          } else {
            newTexts = texts;
          }
          setTexts(newTexts);
          setSaveMessage(`Vídeo salvo no Firebase com sucesso! Clique em Salvar Alterações para confirmar.`);
        } catch (error) {
          setSaveMessage('Erro ao obter link do vídeo.');
        } finally {
          setUploadProgress(prev => {
            const next = { ...prev };
            delete next[type];
            return next;
          });
          if (type === 'bg') setIsUploadingBg(false);
          else if (type === 'vsl') setIsUploadingVsl(false);
          else if (type === 'scroll') setIsUploadingScroll(false);
          setTimeout(() => setSaveMessage(''), 5000);
        }
      }
    );
  };

  const handleVslCoverUpload = async (file: File) => {
    if (!texts) return;
    setSaveMessage('Processando imagem...');
    try {
      let downloadURL = '';
      try {
        downloadURL = await uploadLessonMedia(file, 'covers', (pct) => {
          setSaveMessage(`Enviando capa (${pct}%)...`);
        });
      } catch (err) {
        console.warn('Storage upload failed, using local compression fallback:', err);
        downloadURL = await compressImageToDataUrl(file, 960, 0.75);
      }
      const newTexts = { ...texts, vslCoverUrl: downloadURL };
      setTexts(newTexts);
      await saveTexts(newTexts);
      setSaveMessage('Capa salva com sucesso!');
    } catch (error: any) {
      console.error("Upload error:", error);
      const reader = new FileReader();
      reader.onload = async (e) => {
        const res = e.target?.result as string;
        if (res) {
          const newTexts = { ...texts, vslCoverUrl: res };
          setTexts(newTexts);
          await saveTexts(newTexts);
          setSaveMessage('Capa salva com sucesso!');
        } else {
          setSaveMessage('Erro ao processar imagem.');
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setTimeout(() => setSaveMessage(''), 5000);
    }
  };

  const handleFeatureCoverUpload = async (file: File, featureNumber: 1 | 2 | 3) => {
    if (!texts) return;
    setSaveMessage(`Processando foto do tópico ${featureNumber}...`);
    try {
      let downloadURL = '';
      try {
        downloadURL = await uploadLessonMedia(file, 'covers', (pct) => {
          setSaveMessage(`Enviando foto (${pct}%)...`);
        });
      } catch (err) {
        console.warn('Storage upload failed, using local compression fallback:', err);
        downloadURL = await compressImageToDataUrl(file, 800, 0.75);
      }
      const newTexts = { ...texts };
      if (featureNumber === 1) newTexts.feature1CoverUrl = downloadURL;
      if (featureNumber === 2) newTexts.feature2CoverUrl = downloadURL;
      if (featureNumber === 3) newTexts.feature3CoverUrl = downloadURL;
      
      setTexts(newTexts);
      await saveTexts(newTexts);
      setSaveMessage('Foto do tópico salva com sucesso!');
    } catch (error: any) {
      console.error("Upload error:", error);
      const reader = new FileReader();
      reader.onload = async (e) => {
        const res = e.target?.result as string;
        if (res) {
          const newTexts = { ...texts };
          if (featureNumber === 1) newTexts.feature1CoverUrl = res;
          if (featureNumber === 2) newTexts.feature2CoverUrl = res;
          if (featureNumber === 3) newTexts.feature3CoverUrl = res;
          setTexts(newTexts);
          await saveTexts(newTexts);
          setSaveMessage('Foto salva com sucesso!');
        } else {
          setSaveMessage('Erro ao processar imagem.');
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setTimeout(() => setSaveMessage(''), 5000);
    }
  };

  const handleInstructorPhotoUpload = async (file: File) => {
    if (!texts) return;
    setSaveMessage('Processando foto do instrutor...');
    try {
      let downloadURL = '';
      try {
        downloadURL = await uploadLessonMedia(file, 'covers', (pct) => {
          setSaveMessage(`Enviando foto (${pct}%)...`);
        });
      } catch (err) {
        console.warn('Storage upload failed, using local compression fallback:', err);
        downloadURL = await compressImageToDataUrl(file, 800, 0.75);
      }
      const newTexts = { ...texts, instructorPhotoUrl: downloadURL };
      setTexts(newTexts);
      await saveTexts(newTexts);
      setSaveMessage('Foto do instrutor salva com sucesso!');
    } catch (error: any) {
      console.error("Upload error:", error);
      const reader = new FileReader();
      reader.onload = async (e) => {
        const res = e.target?.result as string;
        if (res) {
          const newTexts = { ...texts, instructorPhotoUrl: res };
          setTexts(newTexts);
          await saveTexts(newTexts);
          setSaveMessage('Foto salva com sucesso!');
        } else {
          setSaveMessage('Erro ao processar imagem.');
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setTimeout(() => setSaveMessage(''), 5000);
    }
  };

  const handleImageUpload = async (file: File, moduleId: string) => {
    if (!texts) return;
    setUploadingModuleId(moduleId);
    setSaveMessage('Processando capa do módulo...');
    
    try {
      let downloadURL = '';
      try {
        downloadURL = await uploadLessonMedia(file, 'covers', (pct) => {
          setSaveMessage(`Enviando capa (${pct}%)...`);
        });
      } catch (err) {
        console.warn('Storage upload failed, using local compression fallback:', err);
        downloadURL = await compressImageToDataUrl(file, 800, 0.75);
      }
      const mKey = moduleId.startsWith('mod-') ? moduleId.replace('mod-', 'm') : moduleId;
      const modKey = moduleId.startsWith('m') && !moduleId.startsWith('mod-') ? moduleId.replace('m', 'mod-') : moduleId;
      
      const newTexts = { 
        ...texts, 
        moduleCovers: { 
          ...(texts.moduleCovers || {}), 
          [moduleId]: downloadURL,
          [mKey]: downloadURL,
          [modKey]: downloadURL
        } 
      };
      
      setTexts(newTexts);
      await saveTexts(newTexts);
      setSaveMessage('Capa do módulo salva com sucesso!');
    } catch (error: any) {
      console.error("Upload error:", error);
      const reader = new FileReader();
      reader.onload = async (e) => {
        const res = e.target?.result as string;
        if (res) {
          const mKey = moduleId.startsWith('mod-') ? moduleId.replace('mod-', 'm') : moduleId;
          const modKey = moduleId.startsWith('m') && !moduleId.startsWith('mod-') ? moduleId.replace('m', 'mod-') : moduleId;
          const newTexts = { 
            ...texts, 
            moduleCovers: { 
              ...(texts.moduleCovers || {}), 
              [moduleId]: res,
              [mKey]: res,
              [modKey]: res
            } 
          };
          setTexts(newTexts);
          await saveTexts(newTexts);
          setSaveMessage('Capa salva com sucesso!');
        } else {
          setSaveMessage('Erro ao processar imagem.');
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setUploadingModuleId(null);
      setTimeout(() => setSaveMessage(''), 5000);
    }
  };

  const handleSave = async () => {
    if (!texts) return;
    setIsSaving(true);
    setSaveMessage('');
    try {
      await saveTexts(texts);
      setSaveMessage('Configurações salvas com sucesso!');
    } catch (error) {
      console.error(error);
      setSaveMessage('Erro ao salvar as configurações.');
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  if (!texts) return <div className="p-8">Carregando...</div>;

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900 mb-2">Editar Landing Page</h1>
        <p className="text-zinc-500">Personalize os textos e vídeos da sua página de vendas principal.</p>
      </div>

      {saveMessage && (
        <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${saveMessage.includes('Erro') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-medium">{saveMessage}</span>
        </div>
      )}

      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden mb-8 shadow-sm">
        <div className="p-6 border-b border-zinc-200 bg-zinc-50">
          <h2 className="font-bold text-zinc-800">Vídeos da Página</h2>
          <p className="text-sm text-zinc-500 mt-1">Faça o upload do vídeo do seu computador ou cole o link direto de hospedagem.</p>
        </div>
        <div className="p-6 space-y-8">
          {/* Background Video */}
          <div className="p-5 border border-zinc-200 rounded-xl bg-zinc-50/50">
            <label className="block text-sm font-bold text-zinc-800 mb-3">Vídeo Principal (Background Hero)</label>
            
            <div className="flex flex-col gap-4">
              <button 
                onClick={() => bgFileInput.current?.click()}
                disabled={isUploadingBg}
                className="flex items-center justify-center gap-2 w-full py-4 border-2 border-dashed border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg transition-colors cursor-pointer font-medium"
              >
                {isUploadingBg ? <Loader2 className="w-5 h-5 animate-spin" /> : <UploadCloud className="w-5 h-5" />}
                {isUploadingBg ? `Enviando vídeo (${uploadProgress['bg'] || 0}%)...` : 'Fazer Upload do Vídeo do Computador'}
              </button>
              <input 
                type="file" 
                accept="video/mp4,video/webm" 
                className="hidden" 
                ref={bgFileInput}
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'bg')} 
              />
              
              <div className="relative flex items-center">
                <div className="flex-grow border-t border-zinc-200"></div>
                <span className="flex-shrink-0 mx-4 text-zinc-400 text-xs uppercase font-medium">OU COLE O LINK</span>
                <div className="flex-grow border-t border-zinc-200"></div>
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <LinkIcon className="h-5 w-5 text-zinc-400" />
                </div>
                <input
                  type="text"
                  name="videoBackgroundUrl"
                  value={texts.videoBackgroundUrl}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="w-full pl-10 border border-zinc-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
                />
              </div>
            </div>
          </div>

          {/* VSL Video */}
          <div className="p-5 border border-zinc-200 rounded-xl bg-zinc-50/50">
            <label className="block text-sm font-bold text-zinc-800 mb-3">Vídeo Secundário (VSL - "Aprenda como você assiste")</label>
            
            <div className="flex flex-col gap-4">
              <button 
                onClick={() => vslFileInput.current?.click()}
                disabled={isUploadingVsl}
                className="flex items-center justify-center gap-2 w-full py-4 border-2 border-dashed border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg transition-colors cursor-pointer font-medium"
              >
                {isUploadingVsl ? <Loader2 className="w-5 h-5 animate-spin" /> : <UploadCloud className="w-5 h-5" />}
                {isUploadingVsl ? `Enviando vídeo (${uploadProgress['vsl'] || 0}%)...` : 'Fazer Upload do Vídeo Secundário'}
              </button>
              <input 
                type="file" 
                accept="video/mp4,video/webm" 
                className="hidden" 
                ref={vslFileInput}
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'vsl')} 
              />
              
              <div className="relative flex items-center">
                <div className="flex-grow border-t border-zinc-200"></div>
                <span className="flex-shrink-0 mx-4 text-zinc-400 text-xs uppercase font-medium">OU COLE O LINK</span>
                <div className="flex-grow border-t border-zinc-200"></div>
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <LinkIcon className="h-5 w-5 text-zinc-400" />
                </div>
                <input
                  type="text"
                  name="vslVideoUrl"
                  value={texts.vslVideoUrl}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="w-full pl-10 border border-zinc-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
                />
              </div>
              
              <div className="mt-4 pt-4 border-t border-zinc-200">
                <label className="block text-sm font-bold text-zinc-800 mb-3">Capa do Vídeo (Poster)</label>
                {texts.vslCoverUrl && (
                  <div className="mb-3 relative w-full aspect-video rounded-lg overflow-hidden border border-zinc-200">
                    <img src={texts.vslCoverUrl} alt="Capa" className="w-full h-full object-cover" />
                  </div>
                )}
                <button 
                  onClick={() => vslCoverInput.current?.click()}
                  className="flex items-center justify-center gap-2 w-full py-3 border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 rounded-lg transition-colors cursor-pointer text-sm font-medium"
                >
                  <ImageIcon className="w-4 h-4" />
                  Mudar Imagem de Capa
                </button>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  ref={vslCoverInput}
                  onChange={(e) => e.target.files?.[0] && handleVslCoverUpload(e.target.files[0])} 
                />
              </div>
            </div>
          </div>
          
          {/* Scroll Video */}
          <div className="p-5 border border-zinc-200 rounded-xl bg-zinc-50/50">
            <label className="block text-sm font-bold text-zinc-800 mb-1">Vídeo Fundo da Página (Efeito de Rolagem/Mel)</label>
            <p className="text-xs text-zinc-500 mb-3">Recomendado: MP4 curto com vários "keyframes" para rolagem fluida. Ele interage com o scroll do usuário.</p>
            
            <div className="flex flex-col gap-4">
              <button 
                onClick={() => scrollVideoInput.current?.click()}
                disabled={isUploadingScroll}
                className="flex items-center justify-center gap-2 w-full py-4 border-2 border-dashed border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg transition-colors cursor-pointer font-medium"
              >
                {isUploadingScroll ? <Loader2 className="w-5 h-5 animate-spin" /> : <UploadCloud className="w-5 h-5" />}
                {isUploadingScroll ? `Enviando vídeo (${uploadProgress['scroll'] || 0}%)...` : 'Fazer Upload do Vídeo de Fundo'}
              </button>
              <input 
                type="file" 
                accept="video/mp4,video/webm" 
                className="hidden" 
                ref={scrollVideoInput}
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'scroll')} 
              />
              
              <div className="relative flex items-center">
                <div className="flex-grow border-t border-zinc-200"></div>
                <span className="flex-shrink-0 mx-4 text-zinc-400 text-xs uppercase font-medium">OU COLE O LINK</span>
                <div className="flex-grow border-t border-zinc-200"></div>
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <LinkIcon className="h-5 w-5 text-zinc-400" />
                </div>
                <input
                  type="text"
                  name="scrollVideoUrl"
                  value={texts.scrollVideoUrl || ''}
                  onChange={handleChange}
                  placeholder="https://...mp4"
                  className="w-full pl-10 border border-zinc-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden mb-8 shadow-sm">
        <div className="p-6 border-b border-zinc-200 bg-zinc-50">
          <h2 className="font-bold text-zinc-800">Textos Principais</h2>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2">Chamada Principal (Topo da Página)</label>
            <input
              type="text"
              name="heroLeadTitle"
              value={texts.heroLeadTitle || ''}
              placeholder="Ex: Descubra o Fascinante Mundo das Abelhas Sem Ferrão"
              onChange={handleChange}
              className="w-full border border-zinc-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2">Descrição Principal (Topo da Página)</label>
            <textarea
              name="heroLeadSubtitle"
              value={texts.heroLeadSubtitle || ''}
              placeholder="Ex: Transforme sua curiosidade em conhecimento..."
              onChange={handleChange}
              rows={3}
              className="w-full border border-zinc-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2">Título da Seção de Vídeo (Estilo Séries)</label>
            <input
              type="text"
              name="heroTitle"
              value={texts.heroTitle}
              onChange={handleChange}
              className="w-full border border-zinc-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2">Subtítulo da Seção de Vídeo</label>
            <textarea
              name="heroSubtitle"
              value={texts.heroSubtitle}
              onChange={handleChange}
              rows={3}
              className="w-full border border-zinc-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden mb-8 shadow-sm">
        <div className="p-6 border-b border-zinc-200 bg-zinc-50">
          <h2 className="font-bold text-zinc-800">Fotos dos Tópicos (Apresentação)</h2>
          <p className="text-sm text-zinc-500 mt-1">Carregue as imagens para a seção "Você não precisa nascer sabendo..."</p>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Feature 1 */}
          <div className="p-4 border border-zinc-200 rounded-xl bg-zinc-50/50 flex flex-col">
            <h3 className="font-bold text-zinc-800 mb-4">Começando do Zero</h3>
            {texts.feature1CoverUrl && (
              <div className="w-full aspect-[4/3] rounded-lg overflow-hidden border border-zinc-200 mb-4 relative">
                <img src={texts.feature1CoverUrl} alt="Feature 1" className="w-full h-full object-cover" />
              </div>
            )}
            <button 
              onClick={() => feature1Input.current?.click()}
              className="flex items-center justify-center gap-2 w-full py-2 border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 rounded-lg transition-colors cursor-pointer text-sm font-medium mt-auto"
            >
              <ImageIcon className="w-4 h-4" /> Enviar Foto
            </button>
            <input 
              type="file" accept="image/*" className="hidden" ref={feature1Input}
              onChange={(e) => e.target.files?.[0] && handleFeatureCoverUpload(e.target.files[0], 1)} 
            />
          </div>

          {/* Feature 2 */}
          <div className="p-4 border border-zinc-200 rounded-xl bg-zinc-50/50 flex flex-col">
            <h3 className="font-bold text-zinc-800 mb-4">Aprendizado Prático</h3>
            {texts.feature2CoverUrl && (
              <div className="w-full aspect-[4/3] rounded-lg overflow-hidden border border-zinc-200 mb-4 relative">
                <img src={texts.feature2CoverUrl} alt="Feature 2" className="w-full h-full object-cover" />
              </div>
            )}
            <button 
              onClick={() => feature2Input.current?.click()}
              className="flex items-center justify-center gap-2 w-full py-2 border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 rounded-lg transition-colors cursor-pointer text-sm font-medium mt-auto"
            >
              <ImageIcon className="w-4 h-4" /> Enviar Foto
            </button>
            <input 
              type="file" accept="image/*" className="hidden" ref={feature2Input}
              onChange={(e) => e.target.files?.[0] && handleFeatureCoverUpload(e.target.files[0], 2)} 
            />
          </div>

          {/* Feature 3 */}
          <div className="p-4 border border-zinc-200 rounded-xl bg-zinc-50/50 flex flex-col">
            <h3 className="font-bold text-zinc-800 mb-4">No Seu Ritmo</h3>
            {texts.feature3CoverUrl && (
              <div className="w-full aspect-[4/3] rounded-lg overflow-hidden border border-zinc-200 mb-4 relative">
                <img src={texts.feature3CoverUrl} alt="Feature 3" className="w-full h-full object-cover" />
              </div>
            )}
            <button 
              onClick={() => feature3Input.current?.click()}
              className="flex items-center justify-center gap-2 w-full py-2 border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 rounded-lg transition-colors cursor-pointer text-sm font-medium mt-auto"
            >
              <ImageIcon className="w-4 h-4" /> Enviar Foto
            </button>
            <input 
              type="file" accept="image/*" className="hidden" ref={feature3Input}
              onChange={(e) => e.target.files?.[0] && handleFeatureCoverUpload(e.target.files[0], 3)} 
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden mb-8 shadow-sm">
        <div className="p-6 border-b border-zinc-200 bg-zinc-50">
          <h2 className="font-bold text-zinc-800">Seção Quem é o Instrutor (William Balduino)</h2>
          <p className="text-sm text-zinc-500 mt-1">Personalize a foto, nome, biografia e estatísticas do instrutor exibidas na landing page.</p>
        </div>
        <div className="p-6 space-y-6">
          <div className="grid md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-1">
              <label className="block text-sm font-medium text-zinc-700 mb-2">Foto do Instrutor</label>
              {texts.instructorPhotoUrl && (
                <div className="w-full aspect-[4/5] rounded-xl overflow-hidden border border-zinc-200 mb-3 shadow-sm relative">
                  <img src={texts.instructorPhotoUrl} alt="Instrutor" className="w-full h-full object-cover" />
                </div>
              )}
              <button
                onClick={() => instructorPhotoInput.current?.click()}
                className="flex items-center justify-center gap-2 w-full py-2.5 border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg transition-colors text-sm font-medium cursor-pointer"
              >
                <ImageIcon className="w-4 h-4" /> Mudar Foto
              </button>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={instructorPhotoInput}
                onChange={(e) => e.target.files?.[0] && handleInstructorPhotoUpload(e.target.files[0])}
              />
            </div>
            <div className="md:col-span-2 space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Nome do Instrutor</label>
                <input
                  type="text"
                  name="instructorName"
                  value={texts.instructorName || ''}
                  onChange={handleChange}
                  className="w-full border border-zinc-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Título / Cargo</label>
                <input
                  type="text"
                  name="instructorTitle"
                  value={texts.instructorTitle || ''}
                  onChange={handleChange}
                  className="w-full border border-zinc-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Biografia (Parágrafo 1)</label>
                <textarea
                  name="instructorBio"
                  value={texts.instructorBio || ''}
                  onChange={handleChange}
                  rows={3}
                  className="w-full border border-zinc-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">Biografia (Parágrafo 2)</label>
                <textarea
                  name="instructorBio2"
                  value={texts.instructorBio2 || ''}
                  onChange={handleChange}
                  rows={2}
                  className="w-full border border-zinc-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-zinc-200">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Estatística 1 (Número)</label>
              <input
                type="text"
                name="instructorStat1Number"
                value={texts.instructorStat1Number || ''}
                onChange={handleChange}
                className="w-full border border-zinc-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 mb-2"
              />
              <label className="block text-sm font-medium text-zinc-700 mb-1">Estatística 1 (Rótulo)</label>
              <input
                type="text"
                name="instructorStat1Label"
                value={texts.instructorStat1Label || ''}
                onChange={handleChange}
                className="w-full border border-zinc-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Estatística 2 (Número)</label>
              <input
                type="text"
                name="instructorStat2Number"
                value={texts.instructorStat2Number || ''}
                onChange={handleChange}
                className="w-full border border-zinc-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 mb-2"
              />
              <label className="block text-sm font-medium text-zinc-700 mb-1">Estatística 2 (Rótulo)</label>
              <input
                type="text"
                name="instructorStat2Label"
                value={texts.instructorStat2Label || ''}
                onChange={handleChange}
                className="w-full border border-zinc-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden mb-8 shadow-sm">
        <div className="p-6 border-b border-zinc-200 bg-zinc-50">
          <h2 className="font-bold text-zinc-800">Capas dos Módulos (Estilo Netflix)</h2>
          <p className="text-sm text-zinc-500 mt-1">Carregue imagens verticais para os módulos do curso.</p>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockModules.map((mod) => (
            <div key={mod.id} className="p-4 border border-zinc-200 rounded-xl bg-zinc-50/50 flex flex-col">
              <h3 className="font-bold text-zinc-800 mb-1 line-clamp-1">{mod.title}</h3>
              <p className="text-xs text-zinc-500 mb-4 line-clamp-2">{mod.description}</p>
              
              <div className="mt-auto flex flex-col gap-3">
                {(() => {
                  const cover = texts?.moduleCovers?.[mod.id] || 
                                texts?.moduleCovers?.[`m${mod.order}`] || 
                                texts?.moduleCovers?.[mod.id.replace('mod-', 'm')] || 
                                mod.thumbnail;
                  return cover ? (
                    <div className="w-full aspect-[3/4] rounded-lg overflow-hidden border border-zinc-200 shadow-sm relative">
                      <img src={cover} alt="Capa" className="w-full h-full object-cover" />
                    </div>
                  ) : null;
                })()}
                <button 
                  onClick={() => moduleFileInputs.current[mod.id]?.click()}
                  disabled={uploadingModuleId === mod.id}
                  className="flex items-center justify-center gap-2 w-full py-2.5 border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg transition-colors cursor-pointer text-sm font-medium"
                >
                  {uploadingModuleId === mod.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
                  {uploadingModuleId === mod.id ? 'Enviando...' : 'Mudar Capa'}
                </button>
                <input 
                  type="file" 
                  accept="image/jpeg,image/png,image/webp" 
                  className="hidden" 
                  ref={(el) => { moduleFileInputs.current[mod.id] = el; }}
                  onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], mod.id)} 
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden mb-8 shadow-sm">
        <div className="p-6 border-b border-zinc-200 bg-zinc-50">
          <h2 className="font-bold text-zinc-800">Preços & Oferta</h2>
        </div>
        <div className="p-6 grid md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2">Preço Antigo (De)</label>
            <input
              type="text"
              name="priceDe"
              value={texts.priceDe}
              onChange={handleChange}
              className="w-full border border-zinc-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2">Preço Parcelado (Por)</label>
            <input
              type="text"
              name="pricePor"
              value={texts.pricePor}
              onChange={handleChange}
              className="w-full border border-zinc-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2">Preço à vista</label>
            <input
              type="text"
              name="priceAvista"
              value={texts.priceAvista}
              onChange={handleChange}
              className="w-full border border-zinc-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end mb-12">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-xl font-bold transition-colors disabled:opacity-50 shadow-md"
        >
          <Save className="w-5 h-5" />
          {isSaving ? 'Salvando...' : 'Salvar Alterações'}
        </button>
      </div>
    </div>
  );
}
