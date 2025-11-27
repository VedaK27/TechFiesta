FROM node:16-bullseye-slim

# System dependencies
RUN apt-get update && apt-get install -y \
    ffmpeg \
    build-essential \
    python3 \
    libatomic1 \
    pkg-config \
    git \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /usr/src/app

# Clone Vosk Node bindings
RUN git clone https://github.com/alphacep/vosk-api.git

# Install Node binding
RUN cd vosk-api/nodejs && npm install 

# Copy your project files
COPY package.json package-lock.json* ./
RUN npm install

COPY src ./src
COPY model ./model
COPY video ./video

COPY src/index-file.js ./

ENV MODEL_PATH=/models


CMD ["node", "index-file.js", "video/myvideo.mp4"]
