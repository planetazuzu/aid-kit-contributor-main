import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ExternalLink, Download, X, FileText, Image as ImageIcon, FileVideo } from 'lucide-react';
import { RepositoryFile } from '@/utils/github';
import { ParsedMetadata } from '@/utils/parseMarkdown';

interface ResourcePreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  file: RepositoryFile;
  metadata?: ParsedMetadata | null;
}

export function ResourcePreviewModal({ open, onOpenChange, file, metadata }: ResourcePreviewModalProps) {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Determinar tipo de archivo
  const getFileType = (): 'text' | 'image' | 'pdf' | 'video' | 'unknown' => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (['txt', 'md', 'json', 'xml', 'html', 'css', 'js', 'ts', 'tsx', 'jsx'].includes(ext || '')) {
      return 'text';
    }
    if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(ext || '')) {
      return 'image';
    }
    if (ext === 'pdf') {
      return 'pdf';
    }
    if (['mp4', 'webm', 'ogg'].includes(ext || '')) {
      return 'video';
    }
    return 'unknown';
  };

  const fileType = getFileType();

  // Cargar contenido cuando se abre el modal
  useEffect(() => {
    if (open && file.downloadUrl && fileType === 'text') {
      setLoading(true);
      setError(null);
      
      fetch(file.downloadUrl)
        .then(response => {
          if (!response.ok) throw new Error('Error al cargar el archivo');
          return response.text();
        })
        .then(text => {
          setContent(text);
          setLoading(false);
        })
        .catch(err => {
          setError(err.message);
          setLoading(false);
        });
    }
  }, [open, file.downloadUrl, fileType]);

  // URL de GitHub
  const githubUrl = `https://github.com/${import.meta.env.VITE_GITHUB_OWNER || 'planetazuzu'}/${import.meta.env.VITE_GITHUB_REPO || 'ia-primeros-auxilios'}/blob/main/${file.path}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col bg-slate-900 border-slate-800">
        <DialogHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <DialogTitle className="text-xl lg:text-2xl text-slate-100 mb-2">
                {metadata?.titulo || file.name}
              </DialogTitle>
              <DialogDescription className="text-slate-400">
                {metadata?.descripcion || 'Vista previa del recurso'}
              </DialogDescription>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              className="text-slate-400 hover:text-slate-100"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          
          {/* Metadata */}
          {metadata && (
            <div className="flex flex-wrap gap-2 pt-3">
              {metadata.tipo && (
                <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20">
                  {metadata.tipo}
                </Badge>
              )}
              {metadata.idioma && (
                <Badge variant="outline" className="bg-slate-800 text-slate-400 border-slate-700">
                  {metadata.idioma}
                </Badge>
              )}
              {metadata.autor && (
                <Badge variant="outline" className="bg-slate-800 text-slate-400 border-slate-700">
                  👤 {metadata.autor}
                </Badge>
              )}
              {metadata.tags?.map((tag, idx) => (
                <Badge key={idx} variant="outline" className="bg-slate-800 text-slate-400 border-slate-700">
                  #{tag}
                </Badge>
              ))}
            </div>
          )}
        </DialogHeader>

        {/* Contenido de la vista previa */}
        <div className="flex-1 overflow-auto mt-4">
          {loading && (
            <div className="space-y-3">
              <Skeleton className="h-4 w-full bg-slate-800" />
              <Skeleton className="h-4 w-3/4 bg-slate-800" />
              <Skeleton className="h-4 w-5/6 bg-slate-800" />
            </div>
          )}

          {error && (
            <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-4 text-red-400">
              <p className="font-semibold">Error al cargar la vista previa</p>
              <p className="text-sm mt-1">{error}</p>
            </div>
          )}

          {!loading && !error && (
            <>
              {fileType === 'text' && (
                <pre className="bg-slate-800/50 rounded-lg p-4 text-sm text-slate-300 overflow-x-auto whitespace-pre-wrap font-mono border border-slate-700">
                  {content}
                </pre>
              )}

              {fileType === 'image' && file.downloadUrl && (
                <div className="flex items-center justify-center bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                  <img
                    src={file.downloadUrl}
                    alt={metadata?.titulo || file.name}
                    className="max-w-full max-h-[60vh] object-contain rounded"
                  />
                </div>
              )}

              {fileType === 'pdf' && file.downloadUrl && (
                <div className="bg-slate-800/50 rounded-lg p-6 text-center border border-slate-700">
                  <FileText className="h-16 w-16 mx-auto mb-4 text-slate-400" />
                  <p className="text-slate-300 mb-4">
                    Vista previa de PDF no disponible en el navegador
                  </p>
                  <Button asChild variant="outline" className="bg-slate-700 border-slate-600">
                    <a href={file.downloadUrl} download target="_blank" rel="noopener noreferrer">
                      <Download className="h-4 w-4 mr-2" />
                      Descargar PDF
                    </a>
                  </Button>
                </div>
              )}

              {fileType === 'video' && file.downloadUrl && (
                <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                  <video
                    controls
                    className="w-full max-h-[60vh] rounded"
                    src={file.downloadUrl}
                  >
                    Tu navegador no soporta la reproducción de video.
                  </video>
                </div>
              )}

              {fileType === 'unknown' && (
                <div className="bg-slate-800/50 rounded-lg p-6 text-center border border-slate-700">
                  <FileText className="h-16 w-16 mx-auto mb-4 text-slate-400" />
                  <p className="text-slate-300 mb-2">
                    Vista previa no disponible para este tipo de archivo
                  </p>
                  <p className="text-sm text-slate-400 mb-4">
                    Tipo: {file.name.split('.').pop()?.toUpperCase()}
                  </p>
                  <Button asChild variant="outline" className="bg-slate-700 border-slate-600">
                    <a href={file.downloadUrl} download target="_blank" rel="noopener noreferrer">
                      <Download className="h-4 w-4 mr-2" />
                      Descargar archivo
                    </a>
                  </Button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer con acciones */}
        <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-800">
          {file.downloadUrl && (
            <Button
              variant="outline"
              asChild
              className="flex-1 bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
            >
              <a href={file.downloadUrl} download target="_blank" rel="noopener noreferrer">
                <Download className="h-4 w-4 mr-2" />
                Descargar
              </a>
            </Button>
          )}
          <Button
            variant="outline"
            asChild
            className="flex-1 bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
          >
            <a href={githubUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-2" />
              Ver en GitHub
            </a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
