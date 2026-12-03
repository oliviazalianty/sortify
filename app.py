from flask import Flask, render_template, request, jsonify
import csv
import os
import time
import threading
from datetime import datetime

app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "data_nilai_mahasiswa_10000.csv")

COMPLEXITIES = [
    {"name": "Bubble Sort", "best": "O(n)", "average": "O(n²)", "worst": "O(n²)", "space": "O(1)"},
    {"name": "Selection Sort", "best": "O(n²)", "average": "O(n²)", "worst": "O(n²)", "space": "O(1)"},
    {"name": "Insertion Sort", "best": "O(n)", "average": "O(n²)", "worst": "O(n²)", "space": "O(1)"},
    {"name": "Merge Sort", "best": "O(n log n)", "average": "O(n log n)", "worst": "O(n log n)", "space": "O(n)"},
    {"name": "Quick Sort", "best": "O(n log n)", "average": "O(n log n)", "worst": "O(n²)", "space": "O(log n) rata-rata"},
]

def bubble_sort(data):
    arr = data.copy()
    n = len(arr)
    for i in range(n):
        swapped = False
        for j in range(n - i - 1):
            if arr[j]["Nilai"] > arr[j + 1]["Nilai"]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swapped = True
        if not swapped:
            break
    return arr

def selection_sort(data):
    arr = data.copy()
    for i in range(len(arr)):
        minimum = i
        for j in range(i + 1, len(arr)):
            if arr[j]["Nilai"] < arr[minimum]["Nilai"]:
                minimum = j
        arr[i], arr[minimum] = arr[minimum], arr[i]
    return arr

def insertion_sort(data):
    arr = data.copy()
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j]["Nilai"] > key["Nilai"]:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr

def merge_sort(data):
    if len(data) <= 1:
        return data.copy()
    mid = len(data) // 2
    left = merge_sort(data[:mid])
    right = merge_sort(data[mid:])
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i]["Nilai"] <= right[j]["Nilai"]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    result.extend(left[i:])
    result.extend(right[j:])
    return result

def quick_sort(data):
    arr = data.copy()
    if len(arr) <= 1:
        return arr
    stack = [(0, len(arr) - 1)]
    while stack:
        low, high = stack.pop()
        if low >= high:
            continue
        pivot = arr[(low + high) // 2]["Nilai"]
        i, j = low, high
        while i <= j:
            while arr[i]["Nilai"] < pivot:
                i += 1
            while arr[j]["Nilai"] > pivot:
                j -= 1
            if i <= j:
                arr[i], arr[j] = arr[j], arr[i]
                i += 1
                j -= 1
        if low < j:
            stack.append((low, j))
        if i < high:
            stack.append((i, high))
    return arr

ALGORITHMS = {
    "Bubble Sort": bubble_sort,
    "Selection Sort": selection_sort,
    "Insertion Sort": insertion_sort,
    "Merge Sort": merge_sort,
    "Quick Sort": quick_sort,
}

def load_data():
    if not os.path.exists(DATA_FILE):
        return [], f"File {os.path.basename(DATA_FILE)} belum ditemukan."
    rows = []
    try:
        with open(DATA_FILE, "r", encoding="utf-8-sig", newline="") as f:
            reader = csv.DictReader(f)
            required = {"NIM", "Nama", "Prodi", "Nilai"}
            if not required.issubset(set(reader.fieldnames or [])):
                return [], "Kolom CSV wajib: NIM, Nama, Prodi, Nilai."
            for row in reader:
                try:
                    rows.append({
                        "NIM": (row.get("NIM") or "").strip(),
                        "Nama": (row.get("Nama") or "").strip(),
                        "Prodi": (row.get("Prodi") or "").strip(),
                        "Nilai": float(row["Nilai"]),
                    })
                except (ValueError, TypeError, KeyError):
                    continue
        return rows, None
    except Exception as exc:
        return [], f"Gagal membaca CSV: {exc}"

DATA, DATA_ERROR = load_data()
BENCHMARK = {"running": False, "done": False, "results": {}, "error": None, "started": None}
BENCHMARK_LOCK = threading.Lock()

def run_benchmark():
    with BENCHMARK_LOCK:
        BENCHMARK.update(running=True, done=False, results={}, error=None, started=datetime.now().isoformat())
    try:
        results = {}
        # Semua algoritma diuji pada salinan data yang sama.
        for name, function in ALGORITHMS.items():
            started = time.perf_counter()
            function(DATA)
            results[name] = time.perf_counter() - started
        with BENCHMARK_LOCK:
            BENCHMARK.update(running=False, done=True, results=results)
    except Exception as exc:
        with BENCHMARK_LOCK:
            BENCHMARK.update(running=False, done=False, error=str(exc))

@app.route("/")
def index():
    values = [item["Nilai"] for item in DATA]
    stats = {
        "total": len(DATA),
        "average": sum(values) / len(values) if values else 0,
        "highest": max(values) if values else 0,
        "lowest": min(values) if values else 0,
    }
    return render_template("index.html", stats=stats, data_error=DATA_ERROR,
                           complexities=COMPLEXITIES, algorithms=list(ALGORITHMS.keys()))

@app.route("/api/data")
def api_data():
    keyword = request.args.get("q", "").strip().lower()
    algorithm = request.args.get("algorithm", "")
    order = request.args.get("order", "Ascending")
    try:
        page = max(1, int(request.args.get("page", 1)))
        per_page = min(100, max(10, int(request.args.get("per_page", 50))))
    except ValueError:
        page, per_page = 1, 50

    rows = DATA.copy()
    if keyword:
        rows = [r for r in rows if keyword in r["NIM"].lower()
                or keyword in r["Nama"].lower() or keyword in r["Prodi"].lower()]
    if algorithm in ALGORITHMS:
        rows = ALGORITHMS[algorithm](rows)
        if order == "Descending":
            rows.reverse()
    total = len(rows)
    start = (page - 1) * per_page
    return jsonify({"rows": rows[start:start + per_page], "total": total,
                    "page": page, "per_page": per_page,
                    "pages": max(1, (total + per_page - 1) // per_page)})

@app.route("/api/benchmark/start", methods=["POST"])
def benchmark_start():
    with BENCHMARK_LOCK:
        if BENCHMARK["running"]:
            return jsonify({"ok": True, "message": "Pengujian sedang berlangsung."})
        if BENCHMARK["done"]:
            return jsonify({"ok": True, "message": "Hasil pengujian sudah tersedia."})
        if not DATA:
            return jsonify({"ok": False, "message": "Data mahasiswa kosong atau belum tersedia."}), 400
        thread = threading.Thread(target=run_benchmark, daemon=True)
        thread.start()
    return jsonify({"ok": True, "message": "Pengujian dimulai."})

@app.route("/api/benchmark/status")
def benchmark_status():
    with BENCHMARK_LOCK:
        return jsonify({k: v for k, v in BENCHMARK.items() if k != "started"})

@app.route("/api/benchmark/reset", methods=["POST"])
def benchmark_reset():
    with BENCHMARK_LOCK:
        if BENCHMARK["running"]:
            return jsonify({"ok": False, "message": "Pengujian masih berjalan."}), 409
        BENCHMARK.update(running=False, done=False, results={}, error=None, started=None)
    return jsonify({"ok": True})

if __name__ == "__main__":
    # Local development; Render supplies PORT automatically when deployed.
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
