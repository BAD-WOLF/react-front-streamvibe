#!/usr/bin/env bash

# Sobe o front do StreamVibe em dev e mostra o endereço dele.
# Uso: ./start.sh
#
# NOTA (dez/2026): criado para não ser preciso montar comandos no terminal. O
# back é outro projeto e tem o start.sh dele (na raiz do backend). O -V troca o
# node_modules do container pelo da imagem: uma dependência nova entra sozinha.

set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"

PORT=5173
WAIT_SECONDS=120

if ! docker info > /dev/null 2>&1; then
    echo "❌ O Docker não está rodando. Abra o Docker e rode ./start.sh de novo."
    exit 1
fi

echo "📋 Construindo e subindo o front..."
docker compose up -d --build -V

echo "📋 Esperando o front responder..."
SECONDS=0
until curl -fs -o /dev/null --max-time 5 "http://localhost:${PORT}/"; do
    if (( SECONDS >= WAIT_SECONDS )); then
        echo "❌ O front não respondeu em ${WAIT_SECONDS}s. As últimas linhas do log:"
        docker compose logs --tail 40 app
        exit 1
    fi
    sleep 2
done

# No WSL2, o IP da máquina: abre no navegador do Windows e em outros aparelhos.
HOST="$(hostname -I 2> /dev/null | awk '{print $1}' || true)"
URL="http://${HOST:-localhost}:${PORT}/pt_BR"

echo ""
echo "✅ Front no ar:   ${URL}"
echo "   Configurações: ${URL}/owner/settings"
if ! curl -fs -o /dev/null --max-time 5 "http://localhost:8000/health"; then
    echo "⚠️  O back não está respondendo. Na raiz do backend: ./start.sh"
fi
