import { useCallback, useState } from "react";
import { Upload, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface UploadAreaProps {
  onImageUpload: (file: File) => void;
}

export const UploadArea = ({ onImageUpload }: UploadAreaProps) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith("image/")) {
        onImageUpload(file);
      }
    },
    [onImageUpload]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onImageUpload(file);
      }
    },
    [onImageUpload]
  );

  return (
    <Card
      className={`glass p-6 transition-all duration-300 ${
        isDragging ? "border-primary glow-primary" : ""
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            {isDragging ? (
              <ImageIcon className="w-8 h-8 text-primary animate-pulse" />
            ) : (
              <Upload className="w-8 h-8 text-primary" />
            )}
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-2">Upload Graph Image</h3>
          <p className="text-sm text-muted-foreground">
            Drop an image here or click to browse
          </p>
        </div>

        <label htmlFor="file-upload">
          <Button variant="outline" className="cursor-pointer" asChild>
            <span>
              <ImageIcon className="w-4 h-4 mr-2" />
              Choose Image
            </span>
          </Button>
          <input
            id="file-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileSelect}
          />
        </label>

        <p className="text-xs text-muted-foreground">
          Supports JPG, PNG, WebP
        </p>
      </div>
    </Card>
  );
};
