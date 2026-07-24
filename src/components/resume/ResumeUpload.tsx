import { useCallback, useState, useRef } from "react";
import { Upload, File, X } from "lucide-react";
import { motion } from "framer-motion";
import { detectFileType } from "@/lib/resumeAnalysis";

interface Props {
  onUpload: (file: File) => void;
}

export function ResumeUpload({ onUpload }: Props) {
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isValidFile = useCallback((file: File) => {
    const type = detectFileType(file);
    return type !== null;
  }, []);

  const handleFile = useCallback((file: File) => {
    if (!isValidFile(file)) return;
    setSelectedFile(file);
    onUpload(file);
  }, [isValidFile, onUpload]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOver(false);
  }, []);

  const handleBrowse = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleRemove = useCallback(() => {
    setSelectedFile(null);
    if (inputRef.current) inputRef.current.value = "";
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card overflow-hidden"
    >
      <div className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Upload className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="font-heading text-sm font-semibold text-foreground">Upload Resume</h2>
            <p className="text-[11px] text-muted-foreground">PDF or DOCX supported</p>
          </div>
        </div>

        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={handleBrowse}
          className={`relative cursor-pointer rounded-xl border-2 border-dashed p-10 text-center transition-colors ${
            dragOver
              ? "border-primary bg-primary/5"
              : "border-border bg-secondary/30 hover:border-primary/40 hover:bg-secondary/50"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.docx"
            onChange={handleInputChange}
            className="hidden"
          />

          {selectedFile ? (
            <div className="flex flex-col items-center gap-2">
              <File className="h-8 w-8 text-primary" />
              <p className="text-sm font-medium text-foreground">{selectedFile.name}</p>
              <p className="text-[11px] text-muted-foreground">
                {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
              <button
                onClick={(e) => { e.stopPropagation(); handleRemove(); }}
                className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 mt-2"
              >
                <X className="h-3 w-3" /> Remove
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Upload className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm font-medium text-foreground">
                Drop your resume here or <span className="text-primary">browse</span>
              </p>
              <p className="text-[11px] text-muted-foreground">
                PDF or DOCX up to 10MB
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
