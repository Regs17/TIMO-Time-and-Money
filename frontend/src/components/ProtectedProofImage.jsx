import { useEffect, useState } from 'react';
import { AlertCircle, LoaderCircle } from 'lucide-react';
import { apiRequest } from '../services/api';

export default function ProtectedProofImage({ transactionId, alt, className, style }) {
  const [source, setSource] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl = null;
    setSource(null);
    setFailed(false);

    apiRequest(`/savings-transactions/${transactionId}/bukti-transfer`, {
      responseType: 'blob',
    })
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setSource(objectUrl);
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [transactionId]);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-emerald-50 text-emerald-700 ${className}`}
        role="img"
        aria-label="Bukti transfer tidak dapat dimuat"
      >
        <AlertCircle className="h-5 w-5" />
      </div>
    );
  }

  if (!source) {
    return (
      <div
        className={`flex items-center justify-center bg-emerald-50 text-emerald-600 ${className}`}
        aria-label="Memuat bukti transfer"
      >
        <LoaderCircle className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  return (
    <img
      src={source}
      alt={alt}
      className={className}
      style={style}
      onError={() => setFailed(true)}
    />
  );
}
