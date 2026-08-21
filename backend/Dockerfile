FROM node:20-slim

# Python is needed inside the backend image because the API spawns
# ml/predict.py as a child process for real-time inference.
RUN apt-get update && \
    apt-get install -y --no-install-recommends python3 python3-pip python3-venv && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install Node dependencies
COPY backend/package*.json ./
RUN npm install --omit=dev

# Install Python dependencies for the ML bridge
COPY ml/requirements.txt ../ml/requirements.txt
RUN pip3 install --break-system-packages --no-cache-dir -r ../ml/requirements.txt

# Copy application code
COPY backend ./
COPY ml ../ml

ENV NODE_ENV=production
EXPOSE 5000

CMD ["node", "src/server.js"]
