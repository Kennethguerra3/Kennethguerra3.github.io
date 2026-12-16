"""Dibuja el mapa de comercios de la portada: un punto por cada 1 000 comercios, agrupados por departamento.

Uso, desde la raíz del repositorio:
  python _herramientas/comercios_mapa.py                    distribución provisional: puntos repartidos por todo el país
  python _herramientas/comercios_mapa.py comercios.csv      distribución real, con las columnas departamento,cantidad

Escribe _data/comercios.yml, que leen index.html y sus piezas. No se edita a mano.
Lima y Callao van juntos: el Callao no tiene espacio para sus propios puntos a esta escala.
Solo usa la biblioteca estándar. Jekyll no publica las carpetas que empiezan con guion bajo.
"""
import csv
import json
import math
import pathlib
import sys
import unicodedata

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ORIGEN = RAIZ / "_herramientas/departamentos.json"
DESTINO = RAIZ / "_data/comercios.yml"

POR_PUNTO = 1000
PROVISIONAL = 230            # puntos cuando todavía no hay CSV
COS, ESCALA = math.cos(math.radians(9.5)), 40
NOMBRES = ["Amazonas", "Áncash", "Apurímac", "Arequipa", "Ayacucho", "Cajamarca", "Cusco", "Huancavelica", "Huánuco", "Ica",
           "Junín", "La Libertad", "Lambayeque", "Lima y Callao", "Loreto", "Madre de Dios", "Moquegua", "Pasco", "Piura",
           "Puno", "San Martín", "Tacna", "Tumbes", "Ucayali"]


def llave(texto):
    plano = unicodedata.normalize("NFD", texto.strip().lower())
    plano = "".join(c for c in plano if not unicodedata.combining(c))
    return "lima y callao" if plano in ("lima", "callao", "prov. const. del callao", "lima metropolitana", "lima provincias") else plano


def leer_departamentos():
    """Contornos en las unidades del SVG, por nombre."""
    nombres = {llave(n): n for n in NOMBRES}
    salida = {n: [] for n in NOMBRES}
    for f in json.loads(ORIGEN.read_text(encoding="utf-8"))["features"]:
        g = f["geometry"]
        partes = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        for parte in partes:
            salida[nombres[llave(f["properties"]["departamento"])]].append([((x + 81.9) * COS * ESCALA, (0.55 - y) * ESCALA) for x, y in parte[0]])
    return salida


def area(a):
    return sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(a, a[1:] + a[:1])) / 2


def centro(a):
    t = area(a)
    pares = list(zip(a, a[1:] + a[:1]))
    cx = sum((x1 + x2) * (x1 * y2 - x2 * y1) for (x1, y1), (x2, y2) in pares) / (6 * t)
    cy = sum((y1 + y2) * (x1 * y2 - x2 * y1) for (x1, y1), (x2, y2) in pares) / (6 * t)
    return cx, cy


def dentro(x, y, anillos):
    si = False
    for a in anillos:
        for (x1, y1), (x2, y2) in zip(a, a[1:] + a[:1]):
            if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
                si = not si
    return si


def borde(x, y, anillos):
    """Distancia al borde más cercano."""
    mejor = 1e9
    for a in anillos:
        for (x1, y1), (x2, y2) in zip(a, a[1:] + a[:1]):
            dx, dy = x2 - x1, y2 - y1
            t = max(0, min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy or 1)))
            mejor = min(mejor, math.hypot(x - x1 - t * dx, y - y1 - t * dy))
    return mejor


def simplificar(a, tolerancia):
    """Douglas-Peucker sobre un anillo cerrado."""
    def recorrer(p):
        if len(p) < 3:
            return p
        (x1, y1), (x2, y2) = p[0], p[-1]
        largo = math.hypot(x2 - x1, y2 - y1)
        def lejos(q):
            if not largo:
                return math.hypot(q[0] - x1, q[1] - y1)
            return abs((x2 - x1) * (y1 - q[1]) - (x1 - q[0]) * (y2 - y1)) / largo
        k = max(range(1, len(p) - 1), key=lambda i: lejos(p[i]))
        if lejos(p[k]) <= tolerancia:
            return [p[0], p[-1]]
        return recorrer(p[:k + 1])[:-1] + recorrer(p[k:])
    mitad = len(a) // 2
    return recorrer(a[:mitad + 1])[:-1] + recorrer(a[mitad:] + a[:1])[:-1]


def trama(anillos, paso, margen=0.0, fase=(0.0, 0.0)):
    """Puntos de una trama triangular que caen dentro de los anillos."""
    xs, ys = [x for a in anillos for x, _ in a], [y for a in anillos for _, y in a]
    alto, puntos = paso * math.sqrt(3) / 2, []
    for j in range(math.floor(min(ys) / alto), math.ceil(max(ys) / alto) + 1):
        for i in range(math.floor(min(xs) / paso) - 1, math.ceil(max(xs) / paso) + 1):
            x, y = (i + (j % 2) / 2 + fase[0]) * paso, (j + fase[1]) * alto
            if dentro(x, y, anillos) and (not margen or borde(x, y, anillos) >= margen):
                puntos.append((x, y))
    return puntos


def repartir(deps, cantidades):
    """Puntos por departamento que suman el total redondeado (restos mayores)."""
    total = round(sum(cantidades.values()) / POR_PUNTO)
    n = {d: int(cantidades[d] // POR_PUNTO) for d in deps}
    faltan = total - sum(n.values())
    for d in sorted(deps, key=lambda d: -(cantidades[d] % POR_PUNTO))[:faltan]:
        n[d] += 1
    return n


def colocar(anillos, n):
    """n puntos bien separados dentro del departamento, y la separación que quedó."""
    if not n:
        return [], 1e9
    paso = 30.0
    while paso > 1:
        puntos = trama(anillos, paso, paso * 0.3)
        if len(puntos) >= n:
            cx, cy = centro(max(anillos, key=lambda a: abs(area(a))))
            return sorted(puntos, key=lambda p: math.hypot(p[0] - cx, p[1] - cy))[:n], paso
        paso *= 0.97
    sys.exit("No caben los puntos")


def provisional(deps):
    """Puntos repartidos por igual en todo el país: se busca la separación que da exactamente PROVISIONAL."""
    paso = 34.0
    while paso > 15:
        for fase in (0.0, 0.25, 0.5, 0.75):
            reparto = {d: trama(a, paso, 0, (fase, fase)) for d, a in deps.items()}
            if sum(map(len, reparto.values())) == PROVISIONAL and all(reparto.values()):
                return reparto, paso
        paso -= 0.02
    sys.exit("No se encontró una separación que deje un punto en cada departamento")


def leer_csv(ruta):
    texto = pathlib.Path(ruta).read_text(encoding="utf-8-sig")
    filas = csv.DictReader(texto.splitlines(), delimiter=";" if texto.splitlines()[0].count(";") else ",")
    nombres, suma = {llave(n): n for n in NOMBRES}, dict.fromkeys(NOMBRES, 0)
    for f in filas:
        f = {llave(k): v for k, v in f.items() if k}
        if llave(f["departamento"]) not in nombres:
            sys.exit(f"Departamento desconocido: {f['departamento']}")
        suma[nombres[llave(f["departamento"])]] += int("".join(c for c in f["cantidad"] if c.isdigit()))
    return suma


def main():
    deps = leer_departamentos()
    cantidades = leer_csv(sys.argv[1]) if len(sys.argv) > 1 else None
    if cantidades:
        n = repartir(deps, cantidades)
        puestos = {d: colocar(a, n[d]) for d, a in deps.items()}
        puntos, paso = {d: p for d, (p, _) in puestos.items()}, min(s for _, s in puestos.values())
    else:
        puntos, paso = provisional(deps)
    grosor = round(min(13, max(4.5, paso * (0.74 if cantidades else 0.5))), 1)

    orden = sorted(deps, key=lambda d: centro(max(deps[d], key=lambda a: abs(area(a))))[1])
    lineas = ["# Lo escribe _herramientas/comercios_mapa.py; no se edita a mano.",
              f"# {'Distribución real, del CSV' if cantidades else 'Distribución PROVISIONAL: puntos repartidos por igual, falta el CSV por departamento'}.",
              f"real: {'true' if cantidades else 'false'}",
              f"puntos: {sum(map(len, puntos.values()))}",
              f"grosor: {grosor}",
              "departamentos:"]
    for d in orden:
        mayor = max(deps[d], key=lambda a: abs(area(a)))
        cx, cy = centro(mayor)
        if puntos[d]:  # la nota señala un punto real, no un hueco
            cx, cy = min(puntos[d], key=lambda p: math.hypot(p[0] - cx, p[1] - cy))
        forma = "".join("M" + " ".join(f"{x:.0f} {y:.0f}" for x, y in simplificar(a, 1.6)) + "z" for a in deps[d] if abs(area(a)) > 12)
        lineas += [f"  - nombre: {d}"]
        if cantidades:
            lineas += [f"    cantidad: {cantidades[d]}"]
        lineas += [f"    x: {cx:.0f}", f"    y: {cy:.0f}", f"    forma: {forma}",
                   "    puntos: " + "".join(f"M{x:.0f} {y:.0f}h0" for x, y in sorted(puntos[d], key=lambda p: (p[1], p[0])))]
    texto = "\n".join(lineas) + "\n"
    destino = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else DESTINO
    destino.write_text(texto, encoding="utf-8", newline="\n")
    print(f"{sum(map(len, puntos.values()))} puntos, separación {paso:.1f}, grosor {grosor}, {len(texto)} bytes")


if __name__ == "__main__":
    main()
