# Frontend untuk Burnout Detection API

Frontend ringan menggunakan React + Vite untuk mengunggah gambar dan memanggil endpoint FastAPI `/api/predict`.

Quick start

1. Masuk ke folder `front-end`:

```powershell
cd "front-end"
```

2. Pasang dependensi dan jalankan dev server:

```powershell
npm install
npm run dev
```

3. (Opsional) ubah target API dengan membuat file `.env` berdasarkan `.env.example`:

```
VITE_API_URL=http://127.0.0.1:8000
```

4. Buka http://localhost:5173 dan gunakan form untuk upload gambar.

Catatan

- Pastikan FastAPI server berjalan (`uvicorn app.main:app --host 127.0.0.1 --port 8000`).
- Endpoint upload memanggil `POST {VITE_API_URL}/api/predict`.

## Deploy ke Hugging Face Spaces (Docker)

Folder ini sudah siap deploy dengan Docker karena sudah berisi:

- `Dockerfile` (build Vite + serve via Nginx pada port `7860`)
- `nginx.conf` (SPA fallback ke `index.html`)
- `.dockerignore`

Langkah deploy:

1. Buat Space baru di Hugging Face, pilih **SDK: Docker**.
2. Upload isi folder `front-end` ini ke root repository Space.
3. Jika backend API berbeda, set build arg `VITE_API_URL` saat build image (opsional).

Contoh test Docker lokal:

```powershell
cd "front-end"
docker build -t burnout-frontend --build-arg VITE_API_URL=https://hanifwibhishana-fastapi-burnout-detection.hf.space/ .
docker run --rm -p 7860:7860 burnout-frontend
```

Lalu buka `http://127.0.0.1:7860`.
