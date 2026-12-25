# Sử dụng Python 3.11 slim nhẹ và tối ưu
FROM python:3.11-slim

# Thiết lập thư mục làm việc trong container
WORKDIR /app

# Ngăn Python ghi file .pyc và bật log trực tiếp ra console
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH="/app/api"

# Cài đặt curl để phục vụ kiểm tra healthcheck nếu cần
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Tận dụng cache của Docker: copy requirements và cài đặt thư viện trước
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Chỉ đóng gói mã API và dữ liệu ứng dụng
COPY api/app ./api/app
RUN useradd --system --create-home fitbreak \
    && mkdir -p /app/api/app/core/dataset/medical_knowledge \
    && chown -R fitbreak /app/api/app/core/dataset/medical_knowledge
USER fitbreak

# Mở cổng API
EXPOSE 8000

# Khởi chạy server FastAPI
CMD ["sh", "-c", "exec uvicorn app.main:app --no-server-header --no-access-log --host 0.0.0.0 --port ${PORT:-8000}"]

