FROM python:3.11-slim

RUN apt-get update && apt-get install -y git && rm -rf /var/lib/apt/lists/*

RUN git clone --depth 1 https://github.com/meshtastic/Meshtasticator.git /app/Meshtasticator

WORKDIR /app/Meshtasticator

RUN pip install --no-cache-dir -r requirements.txt

COPY patch_config.py /tmp/patch_config.py
COPY patch_batch.py /tmp/patch_batch.py
RUN python3 /tmp/patch_config.py && python3 /tmp/patch_batch.py

COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENV MPLBACKEND=Agg

ENTRYPOINT ["/entrypoint.sh"]
CMD ["batch"]
