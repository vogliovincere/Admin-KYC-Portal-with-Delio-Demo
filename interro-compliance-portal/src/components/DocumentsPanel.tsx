import { FileText, ExternalLink, FolderOpen } from 'lucide-react';
import type { Verification } from '../types';

function labelFor(documentType?: string, side?: string): string {
  const parts = [documentType || 'Document', side].filter(Boolean);
  return parts.join(' · ');
}

export function DocumentsPanel({ v }: { v: Verification }) {
  const uploads = v.uploads ?? [];
  const documents = v.documents ?? [];
  const uploadsWithUrl = uploads.filter((u) => u.url);
  const uploadDocIds = new Set(uploadsWithUrl.map((u) => u.documentId).filter(Boolean));
  const metadataOnlyDocs = documents.filter((d) => !d.documentId || !uploadDocIds.has(d.documentId));

  const hasAny = uploadsWithUrl.length > 0 || metadataOnlyDocs.length > 0;

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm p-5">
      <h2 className="text-sm font-semibold text-interro mb-1">Documents</h2>
      <p className="text-xs text-slate-400 mb-4">
        Documents retrieved from Interro (submitted to the verification vendor). Links are time-limited.
      </p>

      {!hasAny && (
        <div className="rounded-lg border border-dashed border-slate-200 py-10 flex flex-col items-center justify-center gap-2 text-slate-400">
          <FolderOpen size={24} />
          <p className="text-sm">No documents were submitted for this verification.</p>
        </div>
      )}

      {hasAny && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {uploadsWithUrl.map((u, i) => {
            const isImage = (u.contentType ?? '').startsWith('image/');
            const isPdf = u.contentType === 'application/pdf';
            return (
              <div key={u.id ?? u.documentId ?? i} className="rounded-lg border border-slate-200 overflow-hidden">
                {isImage && u.url && (
                  <a href={u.url} target="_blank" rel="noreferrer" className="block bg-slate-50">
                    <img
                      src={u.url}
                      alt={labelFor(u.documentType, u.side)}
                      className="w-full h-40 object-cover"
                    />
                  </a>
                )}
                {isPdf && u.url && (
                  <div className="bg-slate-50">
                    <iframe title={labelFor(u.documentType, u.side)} src={u.url} className="w-full h-40" />
                  </div>
                )}
                {!isImage && !isPdf && (
                  <div className="h-40 bg-slate-50 flex items-center justify-center text-slate-300">
                    <FileText size={32} />
                  </div>
                )}
                <div className="p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">
                      {labelFor(u.documentType, u.side)}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{u.fileName ?? '—'}</p>
                  </div>
                  {u.url && (
                    <a
                      href={u.url}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      <ExternalLink size={12} />
                      Open
                    </a>
                  )}
                </div>
              </div>
            );
          })}

          {metadataOnlyDocs.map((d, i) => (
            <div
              key={d.documentId ?? i}
              className="rounded-lg border border-slate-200 border-dashed p-4 flex flex-col gap-1 justify-center bg-slate-50/60"
            >
              <p className="text-sm font-medium text-slate-700">{labelFor(d.documentType, d.side)}</p>
              <p className="text-xs text-slate-400">Status: {d.status ?? 'Unknown'}</p>
              <p className="text-xs text-slate-400 italic mt-1">Preview unavailable</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
