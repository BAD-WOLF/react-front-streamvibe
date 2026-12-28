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

# Leva a wiki para o commit que este repositório aponta, que é sempre o mais novo:
# depois de um git pull, o git status fica limpo sem outro comando. Ela só anda para a
# frente, no branch em que está; com trabalho seu, fica como está. O back faz o mesmo.
update_submodules() {
    local commit path

    while read -r commit path; do
        path="$1/${path}"
        # nunca foi baixado: não é aqui que se decide isso
        [[ -e "${path}/.git" ]] || continue

        if ! git -C "$path" merge-base --is-ancestor "$commit" HEAD 2> /dev/null; then
            # sem o < /dev/null, o ssh engoliria o resto da lista
            if git -C "$path" fetch --quiet origin < /dev/null 2> /dev/null && git -C "$path" merge --quiet --ff-only "$commit" > /dev/null 2>&1; then
                echo "📋 ${path#./} foi para a versão nova"
            else
                echo "⚠️  ${path#./} ficou como está: tem trabalho seu, ou não deu para baixar a versão nova"
            fi
        fi

        update_submodules "$path"
    done < <(git -C "$1" ls-files --stage | awk '$1 == "160000" {print $2, $4}')
}

if ! docker info > /dev/null 2>&1; then
    echo "❌ O Docker não está rodando. Abra o Docker e rode ./start.sh de novo."
    exit 1
fi

if git rev-parse --is-inside-work-tree > /dev/null 2>&1; then
    update_submodules .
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
