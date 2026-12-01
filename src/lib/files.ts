// Règles sur les fichiers envoyés. Partagé entre le navigateur et le serveur.

// 4 Mo au maximum (la limite d'envoi de Vercel est de 4,5 Mo).
export const maxFileBytes = 4 * 1024 * 1024;

export const fileNamePattern = /^[0-9a-f-]{36}\.(png|jpg|webp|pdf)$/;
export const imageNamePattern = /^[0-9a-f-]{36}\.(png|jpg|webp)$/;
export const pdfNamePattern = /^[0-9a-f-]{36}\.pdf$/;

export const fileUrl = (name: string) => `/api/files/${name}`;
