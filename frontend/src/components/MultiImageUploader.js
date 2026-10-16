import React, { useState, useRef } from 'react';
import { LuTrash2, LuStar, LuPlus } from 'react-icons/lu';
import { API_BASE_URL } from '../api';
import { useI18n } from '../i18n';
import './MultiImageUploader.css';

const MAX_IMAGES = 5;

export default function MultiImageUploader({
  images = [],
  onChange,
  token,
  disabled = false,
}) {
  const { t } = useI18n();
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  const handleFiles = async (files) => {
    if (!files || files.length === 0) return;
    setUploadError('');

    const fileList = Array.from(files);
    const availableSlots = MAX_IMAGES - images.length;

    if (availableSlots <= 0) {
      setUploadError(t(`You can only upload a maximum of ${MAX_IMAGES} photos.`));
      return;
    }

    const filesToProcess = fileList.slice(0, availableSlots);
    if (fileList.length > availableSlots) {
      setUploadError(
        t(`Only the first ${availableSlots} photos were selected (max ${MAX_IMAGES}).`)
      );
    }

    // Validate type and size (< 5MB)
    for (const f of filesToProcess) {
      if (!f.type.startsWith('image/')) {
        setUploadError(t('Please select valid image files.'));
        return;
      }
      if (f.size > 5 * 1024 * 1024) {
        setUploadError(t('Each image must be under 5MB.'));
        return;
      }
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      filesToProcess.forEach((file) => {
        formData.append('images', file);
      });

      const response = await fetch(`${API_BASE_URL}/properties/upload-multiple`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'x-lang': localStorage.getItem('lang') === 'am' ? 'am' : 'en',
        },
        body: formData,
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.message || t('Failed to upload images.'));
      }

      const newUrls = data.urls || [];
      const updatedImages = [...images, ...newUrls].slice(0, MAX_IMAGES);
      if (onChange) {
        onChange(updatedImages);
      }
    } catch (err) {
      setUploadError(err.message || t('Error uploading photos.'));
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemove = (indexToRemove) => {
    const updated = images.filter((_, idx) => idx !== indexToRemove);
    if (onChange) onChange(updated);
  };

  const handleMakeCover = (indexToPromote) => {
    if (indexToPromote === 0) return;
    const item = images[indexToPromote];
    const remaining = images.filter((_, idx) => idx !== indexToPromote);
    const updated = [item, ...remaining];
    if (onChange) onChange(updated);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled || isUploading) return;
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="multi-image-uploader">
      <div className="uploader-header">
        <span className="uploader-title">
          {t('Property Photos')} <span className="uploader-limit">({images.length}/{MAX_IMAGES})</span>
        </span>
        <span className="uploader-hint">
          {t('Upload up to 5 photos. First photo is used as the cover listing thumbnail.')}
        </span>
      </div>

      {uploadError && <div className="uploader-error">{uploadError}</div>}

      <div className="uploader-grid">
        {images.map((url, idx) => (
          <div key={`${url}-${idx}`} className="uploader-item">
            <img src={url} alt={`Property upload ${idx + 1}`} />
            
            {idx === 0 ? (
              <span className="uploader-cover-badge">
                <LuStar size={12} /> {t('Cover')}
              </span>
            ) : (
              <button
                type="button"
                className="uploader-action-btn set-cover-btn"
                onClick={() => handleMakeCover(idx)}
                title={t('Set as Cover Photo')}
              >
                {t('Make Cover')}
              </button>
            )}

            <button
              type="button"
              className="uploader-action-btn remove-btn"
              onClick={() => handleRemove(idx)}
              title={t('Remove Image')}
            >
              <LuTrash2 size={14} />
            </button>
          </div>
        ))}

        {images.length < MAX_IMAGES && (
          <div
            className={`uploader-dropzone ${isDragging ? 'is-dragging' : ''} ${
              isUploading ? 'is-loading' : ''
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => !isUploading && fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              style={{ display: 'none' }}
              onChange={(e) => handleFiles(e.target.files)}
              disabled={disabled || isUploading}
            />
            {isUploading ? (
              <div className="uploader-uploading-state">
                <div className="uploader-spinner" />
                <span>{t('Uploading...')}</span>
              </div>
            ) : (
              <div className="uploader-placeholder">
                <div className="uploader-icon-circle">
                  <LuPlus size={22} />
                </div>
                <strong>{t('Add Photos')}</strong>
                <span>{t('Click or drag photos')}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

