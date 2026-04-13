import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../lib/api';

export default function EvidenceUploader({ idRegistro, disabled = false, onUploaded }) {
  const inputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!selectedFile || !selectedFile.type.startsWith('image/')) {
      setPreviewUrl('');
      return undefined;
    }

    const fileUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(fileUrl);

    return () => URL.revokeObjectURL(fileUrl);
  }, [selectedFile]);

  const assignFile = (file) => {
    if (!file) {
      return;
    }

    const validTypes = ['application/pdf'];
    const isImage = file.type.startsWith('image/');
    const isValid = isImage || validTypes.includes(file.type);

    if (!isValid) {
      setFeedback('Solo se permiten imagenes o archivos PDF.');
      return;
    }

    setSelectedFile(file);
    setFeedback('');
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    assignFile(event.dataTransfer.files?.[0]);
  };

  const handleFileChange = (event) => {
    assignFile(event.target.files?.[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setFeedback('Selecciona un archivo antes de enviarlo.');
      return;
    }

    if (disabled) {
      setFeedback('Inicia sesion como docente para subir evidencias.');
      return;
    }

    if (!idRegistro) {
      setFeedback('Primero guarda un registro de clase para asociar la evidencia.');
      return;
    }

    setIsUploading(true);
    setFeedback('');

    try {
      const formData = new FormData();
      formData.append('archivo_evidencia', selectedFile);
      formData.append('id_registro', idRegistro);

      const data = await apiFetch('/api/evidencias', {
        method: 'POST',
        body: formData
      });

      setFeedback(data.mensaje || 'Evidencia enviada correctamente.');
      setSelectedFile(null);
      onUploaded?.(data.evidencia);

      if (inputRef.current) {
        inputRef.current.value = '';
      }
    } catch (error) {
      setFeedback(error.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <section className="rounded-[28px] bg-[#102033] p-6 text-white shadow-suave sm:p-8">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-sky-200">Evidencias</p>
        <h2 className="mt-2 text-2xl font-semibold">Subida con drag and drop</h2>
        <p className="mt-2 text-sm text-slate-300">
          Adjunta imagenes o PDF vinculados al ultimo registro creado.
        </p>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`group rounded-[24px] border border-dashed px-6 py-8 text-center transition ${
          isDragging
            ? 'border-coral bg-white/12 shadow-[0_0_0_4px_rgba(255,122,89,0.18)]'
            : 'border-white/25 bg-white/5 hover:border-sky-200 hover:bg-white/10'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*,.pdf"
          className="hidden"
          onChange={handleFileChange}
        />

        <div className="mx-auto flex max-w-xs flex-col items-center gap-3">
          <div className="rounded-full bg-white/10 p-4 transition group-hover:bg-white/15">
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 16V4" />
              <path d="m7 9 5-5 5 5" />
              <path d="M20 16.5a3.5 3.5 0 0 1-3.5 3.5h-9A3.5 3.5 0 0 1 4 16.5" />
            </svg>
          </div>
          <div>
            <p className="text-base font-semibold">Arrastra tu archivo aqui o haz clic para seleccionar</p>
            <p className="mt-1 text-sm text-slate-300">Formatos permitidos: JPG, PNG, WEBP y PDF</p>
          </div>
        </div>
      </div>

      {selectedFile ? (
        <div className="mt-5 rounded-3xl bg-white/8 p-4">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={selectedFile.name}
              className="h-44 w-full rounded-2xl object-cover"
            />
          ) : (
            <div className="flex h-44 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
              <span className="text-sm font-medium text-sky-100">Archivo PDF listo para enviar</span>
            </div>
          )}
          <p className="mt-3 truncate text-sm font-medium">{selectedFile.name}</p>
        </div>
      ) : null}

      <div className="mt-5 rounded-2xl bg-white/5 px-4 py-3 text-sm text-slate-300">
        ID de registro asociado: <span className="font-semibold text-white">{idRegistro || 'Aun sin registro'}</span>
      </div>

      <button
        type="button"
        onClick={handleUpload}
        disabled={isUploading || disabled}
        className="mt-5 w-full rounded-2xl bg-coral px-5 py-3 text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:bg-slate-500"
      >
        {isUploading ? 'Subiendo evidencia...' : 'Enviar evidencia'}
      </button>

      {disabled ? (
        <p className="mt-4 rounded-2xl bg-white/8 px-4 py-3 text-sm text-sky-50">
          El profesor debe iniciar sesion para asociar evidencias a sus registros.
        </p>
      ) : null}

      {feedback ? (
        <p className="mt-4 rounded-2xl bg-white/8 px-4 py-3 text-sm text-sky-50">{feedback}</p>
      ) : null}
    </section>
  );
}
