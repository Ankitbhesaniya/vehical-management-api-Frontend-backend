import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const deleteFile = (filePath) => {
  try {
    const fullPath = path.join(__dirname, '../../', filePath);
    
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
};

export const deleteMultipleFiles = (filePaths) => {
  if (!Array.isArray(filePaths)) return;
  
  filePaths.forEach(filePath => {
    if (filePath) {
      deleteFile(filePath);
    }
  });
};

export const ensureUploadDirectories = () => {
  const uploadDir = path.join(__dirname, '../../uploads');
  const brandsDir = path.join(uploadDir, 'brands');
  const vehiclesDir = path.join(uploadDir, 'vehicles');

  [uploadDir, brandsDir, vehiclesDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
};

export const getFileUrl = (req, filePath) => {
  if (!filePath) return null;
  
  // Normalize path separators (Windows uses \, web uses /)
  const normalizedPath = filePath.replace(/\\/g, '/');
  
  const protocol = req.protocol;
  const host = req.get('host');
  
  // Remove leading ./ or / if present
  const cleanPath = normalizedPath.replace(/^\.\//, '').replace(/^\//, '');
  
  return `${protocol}://${host}/${cleanPath}`;
};

export const getMultipleFileUrls = (req, filePaths) => {
  if (!Array.isArray(filePaths)) return [];
  return filePaths.map(filePath => getFileUrl(req, filePath));
};