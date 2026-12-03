import { useState } from 'react';
import { FiTrash2, FiUpload } from 'react-icons/fi';

// Shrinks a chosen photo in the browser and returns it as a JPEG data URL,
// so a 5 MB phone photo becomes roughly 100-200 KB before it is saved.
const resizeImage = (file, maxSize) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff'; // JPEG has no transparency
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('That file could not be read as an image.'));
    };
    img.src = url;
  });

// Lets the admin upload an image, paste an image link, or remove the image.
export default function ImageInput({ value, onChange, maxSize = 1200, shape = 'wide' }) {
  const [error, setError] = useState('');
  const isUpload = String(value || '').startsWith('data:');

  const onFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = ''; // allow choosing the same file again
    if (!file) return;
    setError('');
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file (JPG or PNG).');
      return;
    }
    try {
      onChange(await resizeImage(file, maxSize));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="image-input">
      <div className={`image-preview ${shape}`}>{value ? <img src={value} alt="Preview" /> : <span>No image</span>}</div>
      <div className="image-controls">
        <label className="btn-admin">
          <FiUpload /> Upload image
          <input type="file" accept="image/*" onChange={onFile} hidden />
        </label>
        {value && (
          <button type="button" className="btn-admin danger" onClick={() => onChange('')}>
            <FiTrash2 /> Remove
          </button>
        )}
        <input
          type="text"
          placeholder="or paste an image link"
          value={isUpload ? '' : value || ''}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Image link"
        />
        {isUpload && <small>Uploaded image in use.</small>}
        {error && <small className="error-text">{error}</small>}
      </div>
    </div>
  );
}
