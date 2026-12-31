# [Judul: Masalah yang Dipilih] dengan [Algoritma] Iteratif vs Rekursif

> Tugas Besar Analisis Kompleksitas Algoritma · Kelas SS1SE-08-REG-01 · Gasal 2025/2026
> Nomor studi kasus (Bank Referensi Tubes): Nomor 1

## 1. Judul
Fitur Pencarian Buku (Aplikasi Perpustakaan Digital) dengan Linear Search Iteratif vs Binary Search Rekursif.
## 2. Anggota Kelompok
| NIM | Nama Lengkap | Kontribusi |
|108082500024|BiLAL Sukma | membuat code + bikin laporan

## 3. Deskripsi Studi Kasus
- Masalah (User Story): Sebagai pustakawan digital, pengguna ingin mencari buku berdasarkan Title (judul buku) dari total koleksi 103.063 buku, sehingga dapat memverifikasi ketersediaan koleksi secara cepat tanpa harus menelusuri data satu per satu.
- Dataset: Books Dataset
  - Sumber: Books Dataset (Kaggle / CSV Dataset Buku)
  - Jumlah data: 103.063 baris buku (untuk keperluan pengujian performa/sampling, digunakan minimal 6 ukuran data mulai dari n = 100 s.d. 1000).
  - Kolom yang digunakan: Title (judul buku sebagai kunci pencarian utama), serta kolom pendukung Authors, Category, dan Publisher.
- Fitur Aplikasi:
  - Pencarian buku berdasarkan Title dengan dua mode algoritma yang bisa dipilih pengguna melalui dropdown/toggle (Linear Search Iteratif vs Binary Search Rekursif).
  - Menampilkan jumlah langkah/perbandingan (*comparisons*) dan waktu eksekusi setiap kali pencarian dijalankan.
  - Kedua algoritma diimplementasikan sendiri (tanpa menggunakan fungsi pencarian bawaan bahasa pemrograman) dan diakses melalui satu *interface*/kontrak yang sama (**Strategy Pattern**) agar dapat saling ditukar tanpa mengubah kode pemanggil.
## 4. Deskripsi Dua Algoritma
### 4.1 Versi Iteratif
### 4.1 Versi Iteratif (Linear Search)
Penjelasan: Memeriksa setiap elemen dalam array/daftar buku satu per satu secara berurutan dari indeks pertama (`0`) hingga indeks terakhir (n - 1) sampai judul buku yang dicari ditemukan atau seluruh data selesai diperiksa.

java code
function linearSearchIterative(arr, target) {
  let steps = 0;
  for (let i = 0; i < arr.length; i++) {
    steps++;
    if (arr[i].title === target) {
      return { index: i, steps };
    }
  }
  return { index: -1, steps };
}

### 4.2 Versi Rekursif
Penjelasan: Bekerja dengan prinsip Divide and Conquer pada data buku yang harus diurutkan berdasarkan Title terlebih dahulu. Algoritma membagi rentang pencarian menjadi dua bagian dengan memeriksa elemen tengah (mid), lalu memanggil dirinya sendiri pada setengah bagian kiri atau kanan sesuai hasil perbandingan alfabetis.

Base Case:
Target ditemukan (arr[mid].title === target).
Rentang pencarian habis / data tidak ditemukan (low > high).
Recursive Case:
Jika arr[mid].title > target, lakukan pencarian rekursif ke bagian kiri: binarySearchRecursive(arr, target, low, mid - 1).
Jika arr[mid].title < target, lakukan pencarian rekursif ke bagian kanan: binarySearchRecursive(arr, target, mid + 1, high)

function binarySearchRecursive(arr, target, low = 0, high = arr.length - 1, steps = 0) {
  if (low > high) {
    return { index: -1, steps }; // Base case: tidak ditemukan
  }

  steps++;
  const mid = Math.floor((low + high) / 2);

  if (arr[mid].title === target) {
    return { index: mid, steps }; // Base case: ditemukan
  } else if (arr[mid].title > target) {
    return binarySearchRecursive(arr, target, low, mid - 1, steps); // Recursive case (kiri)
  } else {
    return binarySearchRecursive(arr, target, mid + 1, high, steps); // Recursive case (kanan)
  }
}


### 4.3 Alasan Pemilihan
Kapan Linear Search cukup dipakai: Linear Search cocok digunakan ketika ukuran dataset kecil (misalnya n ≤ 100), data bersifat dinamis/sering berubah-ubah sehingga tidak efisien jika harus terus diurutkan ulang, atau pencarian hanya dilakukan sesekali.

Kapan Binary Search lebih unggul: Binary Search jauh lebih unggul untuk dataset berskala besar (seperti 103.063 data buku) dengan frekuensi pencarian yang tinggi. Meskipun terdapat biaya sorting di awal ($O(n \log n)$), biaya tersebut akan terbayar lunas (amortized) karena setiap pencarian berikutnya hanya membutuhkan waktu logaritmik ($O(\log n)$).

## 5. Cara Menjalankan Aplikasi
```bash
# contoh untuk HTML/JS murni
git clone https://github.com/bilalsukma623-design/Kompleksitas.git
cd [nama-repo]/src
# buka index.html di browser (atau pakai ekstensi Live Server di VS Code)
```
Tuliskan juga kebutuhan instalasi jika memakai Flask, Django, Node.js, dan lain-lain.

## 6. Screenshot Aplikasi
Simpan gambar di folder `screenshots/`, lalu tampilkan:

![Tampilan utama](<img width="922" height="746" alt="Binari Search " src="https://github.com/user-attachments/assets/d2c3194d-78fb-4efd-ac75-737e2be3e782" />
)
![Hasil pengukuran](<img width="900" height="718" alt="data binari search" src="https://github.com/user-attachments/assets/30efef15-4963-493c-9536-bb0bc02b460d" />
)

## 7. Grafik Perbandingan Running Time
![Grafik running time](<img width="900" height="718" alt="data binari search" src="https://github.com/user-attachments/assets/30efef15-4963-493c-9536-bb0bc02b460d" />
)

| n (ukuran masukan) | Iteratif (ms) | Rekursif (ms) |
Kasus	n	Linear (µs)	Binary (µs)	Linear langkah	Binary langkah
Best	100	   0.022	   0.022	       1	          1
Best	200	   0.020	   0.025	       1	          1
Best	400	   0.02      0.019	       1	          1
Best	600	   0.022	   0.023	       1	          1
Best	800	   0.018	   0.028	       1	          1
Best	1000   0.015	   0.020	       1         	  1
Average	100  0.317     0.142	      51	         5.8
Average	200	 0.580	   0.159	      101	         6.8
Average	400	 1.333     0.192	      201	         7.7
Average	600	 2.30	     0.244	      301	         8.5
Average	800	 3.517     0.248	      401	         8.8
Average	1000 5.325	   0.250	      501	         9.0
Worst	100	   0.484	   0.207	      100	          7
Worst	200	   1.269	   0.189	      200	          8
Worst	400	   2.971	   0.221	      400	          9
Worst	600	   6.400	   0.219	      600	          10
Worst	800	   10.350	   0.247	      800	          10
Worst	1000   14.133	   0.256	     1000	          10

Cara Mengukur Running Time
Pengukuran dilakukan menggunakan fungsi performance.now() untuk mengetahui waktu eksekusi algoritma dalam satuan milidetik, kemudian dikonversi ke mikrodetik.

Pengujian dilakukan pada beberapa ukuran input, yaitu 100, 200, 400, 600, 800, dan 1000 data. Setiap algoritma dijalankan pada kondisi Best Case, Average Case, dan Worst Case.

Waktu yang dicatat adalah waktu proses pencarian algoritma, bukan waktu untuk menampilkan hasil ke halaman web.


## 8. Tabel Kelas Kompleksitas
| Versi | Relasi / Hitungan | Best case | Worst case | Average case | Kelas |
|---|---|---|---|---|---|
| Iteratif | T(n) = … | | | | O(…) |
| Rekursif | T(n) = … | | | | O(…) |

| Versi | Relasi / Hitungan | Best Case | Worst Case | Average Case | Kelas |
|---|---|---|---|---|
| Iteratif | T(n) = 1 atau n | O(1) | O(n) | O(n) | Linear |
| Rekursif | T(n) = T(n/2) + 1 | O(1) | O(log n) | O(log n) | Logaritmik |
A. Linear Search Iteratif
Persamaan kompleksitas:

T(n)=T(n-1)+1

Dengan metode penjumlahan:

T(n)=1+1+1+\dots+1= T(n)=n

Sehingga kompleksitasnya:- 
- Best Case: O(1), data ditemukan pada posisi pertama.
- Average Case: O(n), data ditemukan setelah memeriksa sebagian elemen.
- Worst Case: O(n), data ditemukan di posisi terakhir atau tidak ditemukan.

B. Binary Search Rekursif
Persamaan kompleksitas:

T(n)=T(n/2)+1

Substitusi:

T(n)=T(n/2)+1

T(n)=T(n/4)+2

T(n)=T(n/8)+3

Setelah k kali pembagian:
T(n)=T(n/2^k)+k

Ketika data tersisa satu elemen:

n/2^k=1

k=\log_2 n
Maka:
T(n)=O(\log n)

Sehingga kompleksitasnya:
- Best Case: O(1), data ditemukan tepat di tengah.
- Average Case: O(log n).
- Worst Case: O(log n), pencarian terus membagi rentang hingga data ditemukan atau rentang habis.


## 9. Analisis Perbandingan
Bandingkan hasil grafik dengan hasil perhitungan:
A. Apakah bentuk grafik sesuai dengan kelas kompleksitas?
Ya, hasil grafik sesuai dengan teori kompleksitas algoritma.

Linear Search Iteratif memiliki pertumbuhan waktu yang cenderung linear terhadap ukuran input. Semakin banyak data, semakin banyak elemen yang harus diperiksa.

Binary Search Rekursif memiliki pertumbuhan waktu yang cenderung logaritmik. Hal ini disebabkan setiap langkah pencarian membagi rentang data menjadi dua bagian sehingga jumlah langkah bertambah jauh lebih lambat dibandingkan Linear Search.
B. Versi mana yang lebih cepat dan kenapa?
Berdasarkan hasil pengujian, Binary Search Rekursif lebih cepat pada Average Case dan Worst Case.

Pada input 1000 data:
- Linear Search Average Case: 5.325 µs
- Binary Search Average Case: 0.250 µs
- Linear Search Worst Case: 14.133 µs
- Binary Search Worst Case: 0.256 µs
Binary Search lebih cepat karena jumlah langkah pencariannya lebih sedikit.

Namun, Binary Search memiliki overhead pemanggilan fungsi rekursif dan membutuhkan data yang sudah terurut. Linear Search Iteratif tidak membutuhkan data terurut dan memiliki overhead implementasi yang lebih sederhana.
C. Kapan sebaiknya menggunakan versi Iteratif atau Rekursif?
Linear Search Iteratif digunakan ketika:
- Data belum terurut.
- Ukuran data relatif kecil.
- Pencarian dilakukan secara sederhana.
- Ingin menghindari overhead rekursi.
Binary Search Rekursif digunakan ketika:
- Data sudah terurut.
- Ukuran data besar.
- Pencarian dilakukan berulang kali.
- Membutuhkan jumlah langkah pencarian yang lebih sedikit.


## 10. Referensi
1. Levitin, A. *Introduction to the Design and Analysis of Algorithms*, 3rd ed.
2. Neapolitan, R. *Foundations of Algorithms*, 5th ed.
3. [Sumber dataset]
4. [Sumber lain]
