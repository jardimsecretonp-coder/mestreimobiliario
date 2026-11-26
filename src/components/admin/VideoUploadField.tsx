import React, { useState, useRef } from 'react';
import { Upload, Video, CheckCircle2, AlertCircle, X, Film, Play } from 'lucide-react';
import { uploadLessonMedia } from '../../lib/uploadService';
import { formatVideoEmbedUrl } from '../../utils/videoHelper';

interface VideoUploadFieldProps {
  videoUrl: string;
  onChange: (url: string) => void;
  label?: string;
  helperText?: string;
}

export const VideoUploadField: React.FC<VideoUploadFieldProps> = ({
  videoUrl,
  onChange,
  label = 'Vídeo da Aula',
  helperText = 'Faça o upload do arquivo de vídeo (MP4, WebM, MOV) do seu computador ou informe um link externo.'
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadingFileInfo, setUploadingFileInfo] = useState<{ name: string; size: string } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number) => {
    if (bytes >= 1024 * 1024 * 1024) {
      return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleFile = async (file: File) => {
    if (!file) return;

    // Sem limite de tamanho: aceita arquivos de qualquer tamanho (GBs, etc.)
    try {
      setErrorMsg(null);
      setIsUploading(true);
      setUploadingFileInfo({
        name: file.name,
        size: formatFileSize(file.size),
      });
      setUploadProgress(5);

      const url = await uploadLessonMedia(file, 'videos', (percent) => {
        setUploadProgress(percent);
      });

      onChange(url);
      setUploadProgress(100);
      setTimeout(() => {
        setUploadProgress(null);
        setUploadingFileInfo(null);
      }, 2500);
    } catch (err: any) {
      console.error('Erro no upload do vídeo:', err);
      setErrorMsg(err.message || 'Falha ao realizar o upload do arquivo de vídeo. Tente novamente.');
      setUploadProgress(null);
      setUploadingFileInfo(null);
    } finally {
      setIsUploading(false);
    }
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
    // reset input so the same file can be re-uploaded if desired
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const parsedVideo = formatVideoEmbedUrl(videoUrl);
  const fileName = videoUrl ? videoUrl.split('/').pop()?.split('?')[0] : '';

  return (
    <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <label className="text-sm font-bold text-zinc-100 flex items-center gap-2">
          <Video className="w-4 h-4 text-amber-400" />
          <span>{label}</span>
        </label>
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 border border-amber-500/30 text-amber-300 uppercase tracking-wider">
            Sem limite de tamanho
          </span>
          {videoUrl ? (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 flex items-center gap-1.5 shadow-sm">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Vídeo Vinculado</span>
            </span>
          ) : (
            <span className="text-[11px] text-amber-400/90 font-medium">
              Upload de Arquivo ou Link
            </span>
          )}
        </div>
      </div>

      <p className="text-xs text-zinc-400">
        {helperText}
      </p>

      {/* Error Alert */}
      {errorMsg && (
        <div className="p-3 bg-red-950/60 border border-red-500/50 rounded-xl text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-none text-red-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Video Preview Player if URL is present */}
      {videoUrl && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-300">
            <span className="font-semibold flex items-center gap-1.5 text-amber-300">
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Prévia do Reprodutor de Vídeo:</span>
            </span>
            <button
              type="button"
              onClick={() => onChange('')}
              className="text-red-400 hover:text-red-300 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Remover vídeo</span>
            </button>
          </div>

          <div className="relative aspect-video w-full max-w-lg rounded-xl overflow-hidden bg-black border border-zinc-700 shadow-xl">
            {parsedVideo.isDirectVideo ? (
              <video
                key={videoUrl}
                src={parsedVideo.embedUrl}
                controls
                preload="metadata"
                className="w-full h-full object-contain"
              />
            ) : (
              <iframe
                src={parsedVideo.embedUrl || videoUrl}
                title="Prévia do Vídeo"
                className="w-full h-full border-0"
                allowFullScreen
              />
            )}
          </div>

          {fileName && (
            <p className="text-[11px] text-zinc-400 truncate max-w-lg">
              Arquivo ativo: <span className="text-zinc-200 font-mono">{fileName}</span>
            </p>
          )}
        </div>
      )}

      {/* Big Drag and Drop / File Upload Zone */}
      <div className="space-y-2">
        <input
          type="file"
          ref={fileInputRef}
          accept="video/mp4,video/webm,video/quicktime,video/x-matroska,video/*"
          onChange={onFileInputChange}
          className="hidden"
        />

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
            isDragging
              ? 'border-amber-400 bg-amber-500/10'
              : 'border-zinc-700 hover:border-amber-500/60 bg-zinc-900/60 hover:bg-zinc-900'
          } ${isUploading ? 'opacity-70 pointer-events-none' : ''}`}
        >
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-inner">
              <Upload className="w-7 h-7" />
            </div>

            <div>
              <p className="text-sm font-bold text-white mb-1">
                {isUploading ? 'Enviando arquivo de vídeo...' : 'Fazer Upload do Arquivo de Vídeo'}
              </p>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                Clique aqui para selecionar do seu computador ou arraste o arquivo até aqui (MP4, WebM, MOV, MKV — <strong className="text-amber-400 font-semibold">sem limite de tamanho</strong>).
              </p>
            </div>

            <button
              type="button"
              disabled={isUploading}
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all cursor-pointer active:scale-95"
            >
              <Film className="w-4 h-4" />
              <span>{videoUrl ? 'Trocar Arquivo de Vídeo' : 'Selecionar Arquivo de Vídeo'}</span>
            </button>
          </div>
        </div>

        {/* Live Upload Progress */}
        {isUploading && (
          <div className="p-3.5 rounded-xl bg-zinc-900 border border-amber-500/40 space-y-2 animate-fade-in shadow-md">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-amber-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                <span>Enviando vídeo para a plataforma...</span>
              </span>
              <span className="font-bold text-amber-300 font-mono">
                {uploadProgress !== null ? `${uploadProgress}%` : 'Enviando...'}
              </span>
            </div>

            {uploadingFileInfo && (
              <div className="flex items-center justify-between text-[11px] text-zinc-300 bg-zinc-950/70 px-3 py-1.5 rounded-lg border border-zinc-800">
                <span className="truncate max-w-[70%] font-mono text-zinc-200">
                  {uploadingFileInfo.name}
                </span>
                <span className="text-amber-400 font-semibold flex-none">
                  Tamanho: {uploadingFileInfo.size}
                </span>
              </div>
            )}

            <div className="w-full h-2.5 rounded-full bg-zinc-800 overflow-hidden p-0.5 border border-zinc-700">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full transition-all duration-200"
                style={{ width: `${uploadProgress || 15}%` }}
              />
            </div>
            <p className="text-[11px] text-zinc-400">
              Arquivos grandes podem demorar alguns minutos dependendo da sua conexão. Mantenha esta página aberta.
            </p>
          </div>
        )}
      </div>

      {/* Secondary URL input alternative */}
      <div className="pt-2 border-t border-zinc-800/80">
        <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
          Ou informe o link direto do vídeo (YouTube, Vimeo ou link MP4 externo):
        </label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={videoUrl}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=... ou link direto .mp4"
            className="flex-1 px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 text-xs"
          />
          {videoUrl && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-xs cursor-pointer"
              title="Limpar campo"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <p className="text-[11px] text-zinc-500 mt-1">
          Ao subir um arquivo acima, este link é preenchido automaticamente com o endereço seguro do arquivo.
        </p>
      </div>
    </div>
  );
};
