"""Resume media/inicio/sismos.bin para el mapa de sismos del caso Riesgos del Perú: por celda y por año, cuántos sismos y el mayor.

Uso, desde la raíz del repositorio:  python _herramientas/sismos_portada.py
Escribe media/inicio/portada.json. Volver a correrlo cada vez que cambie sismos.bin.
Solo usa la biblioteca estándar. Jekyll no publica las carpetas que empiezan con guion bajo.

Formato de portada.json
  desde, hasta   años del catálogo
  lugares        nombres de departamento; el índice 0 es "fuera del territorio"
  resto          registros de los sismos que no caen en ninguna celda dibujada
  celdas         [x, y, lugar, registros]; x, y en las unidades del SVG de _includes/mapa-sismos.html;
                 lugar negativo = en el mar, frente a ese departamento
  registros      lista plana: años desde el registro anterior, sismos, mayor magnitud x10 y,
                 solo si el mayor llega a 5: sismos de 5 o más, de 6 o más y de 7 o más
"""
import gzip
import json
import math
import pathlib
import re
import struct
import sys
from collections import Counter, defaultdict

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ORIGEN = RAIZ / "media/inicio/sismos.bin"
DIBUJO = RAIZ / "_includes/mapa-sismos.html"
DESTINO = RAIZ / "media/inicio/portada.json"

DESDE, HASTA = 1960, 2026
TRAMO = HASTA - DESDE + 1
PASO = 0.36  # grados por celda, igual que el SVG
COS, ESCALA = math.cos(math.radians(9.5)), 40
LUGARES = ["", "Amazonas", "Áncash", "Apurímac", "Arequipa", "Ayacucho", "Cajamarca", "Callao", "Cusco",
           "Huancavelica", "Huánuco", "Ica", "Junín", "La Libertad", "Lambayeque", "Lima", "Loreto",
           "Madre de Dios", "Moquegua", "Pasco", "Piura", "Puno", "San Martín", "Tacna", "Tumbes", "Ucayali"]


def centro(i, j):
    """Centro de la celda en las unidades del SVG."""
    lon, lat = -84 + (i + 0.5) * PASO, -24 + (j + 0.5) * PASO
    return f"{(lon + 81.9) * COS * ESCALA:.0f}", f"{(0.55 - lat) * ESCALA:.0f}"


def registros(por_anio):
    plano, antes = [], 0
    for anio in sorted(por_anio):
        mags = por_anio[anio]
        mayor = max(mags)
        plano += [anio - antes, len(mags), mayor]
        if mayor >= 50:
            plano += [sum(m >= corte for m in mags) for corte in (50, 60, 70)]
        antes = anio
    return plano


def main():
    datos = ORIGEN.read_bytes()
    n, _ = struct.unpack_from("<2I", datos, 0)
    dibujadas = {tuple(p) for p in re.findall(r"M(-?\d+) (-?\d+)h0", DIBUJO.read_text(encoding="utf-8"))}

    sismos, lugares = defaultdict(lambda: defaultdict(list)), defaultdict(Counter)
    for k in range(n):
        x, y, _, t, mag, lugar = struct.unpack_from("<4H2B", datos, 8 + k * 10)
        lon, lat = -84 + x / 65535 * 18, -24 + y / 65535 * 26
        celda = centro(math.floor((lon + 84) / PASO), math.floor((lat + 24) / PASO))
        clave = celda if celda in dibujadas else None
        anio = min(TRAMO - 1, int(t / 65535 * TRAMO))
        # La magnitud viaja en pasos de 0,05. Se trunca para que 6,95 no pase a contar como 7
        sismos[clave][anio].append(mag // 2)
        lugares[clave][lugar] += 1

    celdas = []
    for c in sorted(dibujadas, key=lambda p: (int(p[1]), int(p[0]))):
        lugar = 0
        if c in lugares:
            d = lugares[c].most_common(1)[0][0]
            lugar = -(d & 127) if d & 128 else d
        celdas.append([int(c[0]), int(c[1]), lugar, registros(sismos[c]) if c in sismos else []])

    salida = {"desde": DESDE, "hasta": HASTA, "lugares": LUGARES, "resto": registros(sismos[None]), "celdas": celdas}
    texto = json.dumps(salida, ensure_ascii=False, separators=(",", ":"))
    DESTINO.write_text(texto, encoding="utf-8", newline="\n")

    fuera = sum(len(v) for v in sismos[None].values())
    grandes = sum(m >= 70 for c in sismos.values() for v in c.values() for m in v)
    grandes_fuera = sum(m >= 70 for v in sismos[None].values() for m in v)
    peso = len(gzip.compress(texto.encode(), 6))
    print(f"sismos {n}, en el mapa {n - fuera}, fuera {fuera}; magnitud 7 o más {grandes}, fuera {grandes_fuera}")
    print(f"celdas {len(celdas)}, con sismos {sum(bool(c[3]) for c in celdas)}; {len(texto)} bytes, {peso} comprimido")
    if peso > 60_000:
        sys.exit("portada.json pasa de 60 KB comprimido")


if __name__ == "__main__":
    main()
