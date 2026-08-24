import {
  IconFileText,
  IconFileTypography,
  IconStack2,
  IconScissors,
  IconPhoto,
  IconFoldDown
} from '@tabler/icons-react';

const envApiUrl = import.meta.env.VITE_API_URL;
const PRODUCTION_BACKEND_URL = "https://liminal-backend.graysky-045a6d57.eastasia.azurecontainerapps.io";

export const API_BASE = (() => {
  if (envApiUrl && envApiUrl.trim()) {
    let clean = envApiUrl.trim().replace(/\/+$/, '');
    // In production, enforce HTTPS if not pointing to localhost
    if (
      import.meta.env.PROD &&
      !clean.startsWith('https://') &&
      !clean.includes('localhost') &&
      !clean.includes('127.0.0.1')
    ) {
      clean = clean.replace(/^http:\/\//i, 'https://');
    }
    return clean;
  }
  return import.meta.env.PROD ? PRODUCTION_BACKEND_URL : "http://localhost:8000";
})();

export const TOOLS = [
  {
    id: "word-to-pdf",
    title: "Word ke PDF",
    shortTitle: "Word ke PDF",
    desc: "Ubah file Word (.doc, .docx) menjadi PDF secara rahasia dan aman.",
    accept: ".doc,.docx",
    multiple: false,
    dropTitle: "Tarik & Letakkan file Word di sini",
    icon: <IconFileText className="w-5 h-5" stroke={2} />
  },
  {
    id: "pdf-to-word",
    title: "PDF ke Word",
    shortTitle: "PDF ke Word",
    desc: "Konversi dokumen PDF ke format Word (.docx) yang dapat diedit.",
    accept: ".pdf",
    multiple: false,
    dropTitle: "Tarik & Letakkan file PDF di sini",
    icon: <IconFileTypography className="w-5 h-5" stroke={2} />
  },
  {
    id: "merge-pdf",
    title: "Gabungkan PDF",
    shortTitle: "Gabung PDF",
    desc: "Satukan beberapa file PDF menjadi satu dokumen rapi dengan urutan yang bisa Anda atur.",
    accept: ".pdf",
    multiple: true,
    dropTitle: "Tarik beberapa file PDF untuk diatur & digabung",
    icon: <IconStack2 className="w-5 h-5" stroke={2} />
  },
  {
    id: "split-pdf",
    title: "Pisah PDF",
    shortTitle: "Pisah PDF",
    desc: "Ekstrak halaman tertentu dari dokumen PDF menjadi file terpisah.",
    accept: ".pdf",
    multiple: false,
    dropTitle: "Tarik & Letakkan file PDF di sini",
    icon: <IconScissors className="w-5 h-5" stroke={2} />
  },
  {
    id: "jpg-to-pdf",
    title: "JPG ke PDF",
    shortTitle: "Gambar ke PDF",
    desc: "Ubah gambar JPG atau PNG menjadi dokumen PDF dengan urutan halaman yang rapi.",
    accept: "image/jpeg,image/png",
    multiple: true,
    dropTitle: "Tarik beberapa gambar (JPG/PNG) di sini",
    icon: <IconPhoto className="w-5 h-5" stroke={2} />
  },
  {
    id: "compress-pdf",
    title: "Kompres PDF",
    shortTitle: "Kompres PDF",
    desc: "Kurangi ukuran file PDF tanpa banyak mengorbankan kualitas.",
    accept: ".pdf",
    multiple: false,
    dropTitle: "Tarik & Letakkan file PDF di sini",
    icon: <IconFoldDown className="w-5 h-5" stroke={2} />
  }
];
