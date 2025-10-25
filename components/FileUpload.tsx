
import React, { useState, useCallback, useRef } from 'react';
import { UploadIcon } from './icons';

interface FileUploadProps {
  id: string;
  label: string;
  onFileSelect: (file: File | null) => void;
  accept: string;
}

const FileUpload: React.FC<FileUploadProps> = ({ id, label, onFileSelect, accept }) => {
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback((files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0];
      setFileName(file.name);
      onFileSelect(file);
    } else {
      setFileName(null);
      onFileSelect(null);
    }
  }, [onFileSelect]);

  const onDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const onDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const onDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const onDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files);
      e.dataTransfer.clearData();
    }
  };

  return (
    <div className="md:col-span-1">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        {label}
      </label>
      <label
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        onDrop={onDrop}
        className={`flex justify-center w-full h-32 px-4 transition bg-white dark:bg-gray-700 border-2 ${isDragging ? 'border-blue-500' : 'border-gray-300 dark:border-gray-600'} border-dashed rounded-md appearance-none cursor-pointer hover:border-gray-400 focus:outline-none`}
      >
        <span className="flex flex-col items-center justify-center space-x-2 text-center">
          <UploadIcon />
          <span className="font-medium text-gray-600 dark:text-gray-300">
            {fileName ? (
              <span className="text-green-600 dark:text-green-400 break-all">{fileName}</span>
            ) : (
              <>
                Drop file or{' '}
                <span className="text-blue-600 dark:text-blue-400 underline">browse</span>
              </>
            )}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {accept === "image/*" ? "PNG, JPG, GIF" : "PDF"}
          </span>
        </span>
        <input
          ref={fileInputRef}
          id={id}
          type="file"
          accept={accept}
          onChange={(e) => handleFileChange(e.target.files)}
          className="hidden"
        />
      </label>
    </div>
  );
};

export default FileUpload;
