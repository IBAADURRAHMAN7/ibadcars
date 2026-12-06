import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Icon from './Icon';
import { uploadImage } from '../lib/cars';
import { useToast } from '../context/ToastContext';

const MAX_PHOTOS = 30;

export default function ImageUploader({ carId, images, setImages, onRemove, onBusyChange, disabled }) {
  const [uploads, setUploads] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const input = useRef(null);
  const toast = useToast();

  useEffect(() => onBusyChange?.(uploads.length > 0), [uploads.length, onBusyChange]);

  const addFiles = (fileList) => {
    if (disabled) {
      toast('Photo uploads need Firebase. Add your keys to .env.local first.', 'error');
      return;
    }
    const room = MAX_PHOTOS - images.length - uploads.length;
    const files = [...fileList].filter((f) => f.type.startsWith('image/')).slice(0, Math.max(room, 0));
    if (!files.length) {
      if (room <= 0) toast(`A car can have up to ${MAX_PHOTOS} photos.`, 'error');
      return;
    }
    files.forEach((file) => {
      const id = Math.random().toString(36).slice(2);
      const preview = URL.createObjectURL(file);
      setUploads((u) => [...u, { id, preview, progress: 0 }]);
      uploadImage(carId, file, (p) => setUploads((u) => u.map((x) => (x.id === id ? { ...x, progress: p } : x))))
        .then((img) => setImages((list) => [...list, img]))
        .catch((e) => toast(`Couldn't upload ${file.name}: ${e.message}`, 'error'))
        .finally(() => {
          URL.revokeObjectURL(preview);
          setUploads((u) => u.filter((x) => x.id !== id));
        });
    });
  };

  const move = (from, to) =>
    setImages((list) => {
      const next = [...list];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });

  return (
    <div className="uploader">
      <button
        type="button"
        className={`dropzone ${dragOver ? 'is-over' : ''}`}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          addFiles(e.dataTransfer.files);
        }}
      >
        <Icon name="upload" size={26} />
        <strong>Add photos</strong>
        <span>Drop them here or tap to choose. They&rsquo;re resized and compressed before upload.</span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {(images.length > 0 || uploads.length > 0) && (
        <ul className="uploader__grid">
          <AnimatePresence initial={false}>
            {images.map((img, i) => (
              <motion.li
                key={img.path || img.url}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="uploader__item"
              >
                <img src={img.url} alt={`Photo ${i + 1}`} draggable={false} />
                {i === 0 && <span className="uploader__cover">Cover</span>}
                <div className="uploader__tools">
                  <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label="Move earlier">
                    <Icon name="left" size={16} />
                  </button>
                  {i !== 0 && (
                    <button type="button" onClick={() => move(i, 0)} aria-label="Use as cover photo">
                      <Icon name="star" size={16} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => move(i, i + 1)}
                    disabled={i === images.length - 1}
                    aria-label="Move later"
                  >
                    <Icon name="right" size={16} />
                  </button>
                  <button type="button" onClick={() => onRemove(img)} aria-label="Remove photo" className="danger">
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </motion.li>
            ))}
            {uploads.map((u) => (
              <motion.li
                key={u.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="uploader__item is-uploading"
              >
                <img src={u.preview} alt="" />
                <div className="uploader__progress">
                  <span style={{ transform: `scaleX(${u.progress})` }} />
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
