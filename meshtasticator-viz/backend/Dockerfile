FROM meshtasticator:latest

RUN pip install --default-timeout=300 --no-cache-dir fastapi uvicorn pydantic

WORKDIR /app/backend
COPY simulator.py main.py ./

EXPOSE 8000

ENTRYPOINT []
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
