"""Desempacota os .zip da raiz em src/shared/assets/characters e os apaga.

NOTA (dez/2026): criado com o workflow Characters.

- Sem repetir: o nome de cada imagem é a impressão digital do arquivo original,
  e uma imagem quase igual a outra da pasta (a mesma em outro tamanho) também
  não entra. Um .webp que já tem esse nome (um pacote pronto) entra como está.
- As imagens são recortadas na parte visível e reduzidas para 360 px (WebP):
  o tamanho em que aparecem nas telas, em vez de megabytes cada uma.
- As que estão em .github/scripts/characters-skip.txt ficam de fora (biquíni,
  lingerie, poses sensuais e referência a suicídio), também em outro tamanho ou
  formato: cada linha traz a impressão digital do arquivo e a do desenho.
- Só o conteúdo dos arquivos é lido: nenhum caminho de dentro do zip é usado.
"""

import hashlib
import io
import re
import sys
import zipfile
from pathlib import Path

from PIL import Image, UnidentifiedImageError

ROOT = Path(__file__).resolve().parents[2]
TARGET = ROOT / 'src/shared/assets/characters'
SKIP = Path(__file__).with_name('characters-skip.txt')
MAX_SIDE = 360
MAX_FILE_BYTES = 50 * 1024 * 1024
READY = re.compile(r'(?:.*/)?([0-9a-f]{16})\.webp')
LOOK_SIDE = 16
SAME_LOOK = 60  # bits diferentes, de 256


def convert(content: bytes) -> bytes:
    with Image.open(io.BytesIO(content), formats=['PNG', 'WEBP', 'GIF']) as opened:
        image = opened.convert('RGBA')
    visible = image.getchannel('A').point(lambda alpha: 255 if alpha > 12 else 0).getbbox()
    if visible is None:
        raise ValueError('imagem vazia')
    image = image.crop(visible)
    image.thumbnail((MAX_SIDE, MAX_SIDE), Image.Resampling.LANCZOS)
    output = io.BytesIO()
    image.save(output, 'WEBP', quality=82, method=4)
    return output.getvalue()


def look(content: bytes) -> int:
    """O desenho da imagem em 256 bits (dHash): parecido em imagens parecidas."""
    with Image.open(io.BytesIO(content), formats=['WEBP']) as opened:
        image = opened.convert('RGBA')
    flat = Image.new('RGBA', image.size, (128, 128, 128, 255))
    flat.alpha_composite(image)
    small = flat.convert('L').resize((LOOK_SIDE + 1, LOOK_SIDE), Image.Resampling.LANCZOS).tobytes()
    bits = 0
    for row in range(LOOK_SIDE):
        for column in range(LOOK_SIDE):
            at = row * (LOOK_SIDE + 1) + column
            bits = bits << 1 | (small[at] > small[at + 1])
    return bits


def main() -> int:
    lines = [line.split() for line in SKIP.read_text().splitlines() if line and not line.startswith('#')]
    skipped = {line[0][:16] for line in lines}
    skipped_looks = [int(line[1], 16) for line in lines]
    TARGET.mkdir(parents=True, exist_ok=True)
    looks = [look(path.read_bytes()) for path in TARGET.glob('*.webp')]
    count = {'novas': 0, 'repetidas': 0, 'fora da lista': 0, 'não são imagens': 0}

    for path in sorted(ROOT.glob('*.zip')):
        with zipfile.ZipFile(path) as archive:
            for entry in archive.infolist():
                if entry.is_dir() or entry.file_size > MAX_FILE_BYTES:
                    continue
                content = archive.read(entry)
                ready = READY.fullmatch(entry.filename)
                name = ready[1] if ready else hashlib.sha256(content).hexdigest()[:16]
                target = TARGET / f'{name}.webp'
                if name in skipped:
                    count['fora da lista'] += 1
                    continue
                if target.exists():
                    count['repetidas'] += 1
                    continue
                try:
                    image = content if ready else convert(content)
                    drawing = look(image)
                except (UnidentifiedImageError, Image.DecompressionBombError, ValueError, OSError) as error:
                    print(f'::warning::{entry.filename!r}: {error}')
                    count['não são imagens'] += 1
                    continue
                if any((drawing ^ other).bit_count() <= SAME_LOOK for other in skipped_looks):
                    count['fora da lista'] += 1
                    continue
                if any((drawing ^ other).bit_count() <= SAME_LOOK for other in looks):
                    print(f'Repetida: {entry.filename!r}')
                    count['repetidas'] += 1
                    continue
                target.write_bytes(image)
                looks.append(drawing)
                count['novas'] += 1
        path.unlink()

    print(', '.join(f'{name}: {amount}' for name, amount in count.items()))
    return 0


if __name__ == '__main__':
    sys.exit(main())
