# Cara Upload ke cPanel

## File Siap Upload

Semua file production sudah ada di folder **`public`**:

```
public/
├── index.html          (halaman utama)
├── .htaccess           (routing untuk SPA)
└── assets/
    ├── index-xxx.css   (styling)
    └── index-xxx.js    (aplikasi)
```

## Langkah Upload ke cPanel

1. **Download project** ini (klik Download ZIP)

2. **Extract file ZIP** di komputer Anda

3. **Buka folder `public`** di dalam project

4. **Login ke cPanel** hosting Anda

5. **Buka File Manager** di cPanel

6. **Masuk ke folder `public_html`**

7. **Upload SEMUA ISI folder `public`** ke dalam `public_html`:
   - index.html
   - .htaccess
   - folder assets (beserta isinya)

8. **Selesai!** Buka domain Anda di browser

## Catatan Penting

- Upload **ISI folder public**, bukan folder public-nya sendiri
- Pastikan file `.htaccess` ikut ter-upload (kadang hidden)
- Jika sudah ada file lama, hapus dulu atau backup

## Struktur di cPanel

Setelah upload, struktur di `public_html` harus seperti ini:

```
public_html/
├── index.html
├── .htaccess
└── assets/
    ├── index-xxx.css
    └── index-xxx.js
```

Bukan seperti ini (SALAH):
```
public_html/
└── public/          ← JANGAN seperti ini
    ├── index.html
    └── ...
```
