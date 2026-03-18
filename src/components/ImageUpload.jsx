import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { FiUploadCloud, FiX, FiImage } from 'react-icons/fi'

const ImageUpload = ({ onFilesChange, maxFiles = 5, label = 'Upload Images' }) => {
  const [previews, setPreviews] = useState([])

  const onDrop = useCallback((acceptedFiles) => {
    const newPreviews = acceptedFiles.map(file => ({
      file,
      url: URL.createObjectURL(file),
      name: file.name,
      size: (file.size / 1024).toFixed(1) + ' KB'
    }))
    setPreviews(prev => {
      const combined = [...prev, ...newPreviews].slice(0, maxFiles)
      onFilesChange(combined.map(p => p.file))
      return combined
    })
  }, [maxFiles, onFilesChange])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxFiles, maxSize: 5 * 1024 * 1024
  })

  const removeImage = (idx) => {
    setPreviews(prev => {
      const updated = prev.filter((_, i) => i !== idx)
      onFilesChange(updated.map(p => p.file))
      return updated
    })
  }

  return (
    <div>
      {label && <label className="label">{label}</label>}
      <div {...getRootProps()} className={`upload-zone ${isDragActive ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : ''}`}>
        <input {...getInputProps()} />
        <FiUploadCloud className="text-4xl text-primary-400 mx-auto mb-3" />
        {isDragActive
          ? <p className="text-primary-600 font-semibold">Drop images here...</p>
          : <>
              <p className="text-gray-600 dark:text-gray-400 font-medium">Drag & drop or <span className="text-primary-600 underline cursor-pointer">browse</span></p>
              <p className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP up to 5MB each · Max {maxFiles} images</p>
            </>
        }
      </div>

      {previews.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mt-4">
          {previews.map((preview, idx) => (
            <div key={idx} className="relative group rounded-xl overflow-hidden border border-gray-200 dark:border-slate-600">
              <img src={preview.url} alt={preview.name} className="w-full h-24 object-cover" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button onClick={() => removeImage(idx)}
                  className="bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-colors">
                  <FiX className="text-sm" />
                </button>
              </div>
              <div className="absolute bottom-0 left-0 right-0 bg-black/50 px-2 py-1">
                <p className="text-white text-xs truncate">{preview.name}</p>
              </div>
            </div>
          ))}
          {previews.length < maxFiles && (
            <div {...getRootProps()} className="border-2 border-dashed border-gray-200 dark:border-slate-600 rounded-xl h-24 flex items-center justify-center cursor-pointer hover:border-primary-400 transition-colors">
              <FiImage className="text-2xl text-gray-300" />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ImageUpload
