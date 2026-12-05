import { useEffect, useState } from 'react';
export function Portrait({ image, alt = '' }: { image?: Blob; alt?: string }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!(image instanceof Blob)) { setUrl(''); return; }
    const next = URL.createObjectURL(image);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [image]);
  return url ? <img alt={alt} src={url} /> : <span aria-hidden="true">◇</span>;
}


