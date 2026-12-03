export function compressImageFile(file, maxWidth = 800, quality = 0.7) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error("No file selected"));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onloadend = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.src = reader.result;
      img.onload = () => {
        const targetWidth = Math.min(maxWidth, img.width || maxWidth);
        const scale = img.width ? targetWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = targetWidth;
        canvas.height = Math.round((img.height || targetWidth) * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
    };
    reader.readAsDataURL(file);
  });
}
