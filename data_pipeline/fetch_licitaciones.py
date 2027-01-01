#!/usr/bin/env python3
"""
LiciClara — Pipeline de extracción y normalización de licitaciones públicas (España).

Descarga, parsea, filtra y normaliza licitaciones abiertas del feed oficial ATOM/XML
(estándar CODICE) de la Plataforma de Contratación del Sector Público (PLACSP),
generando un archivo `licitaciones.json` ligero y listo para ser consumido por el frontend.

Uso básico:
    python3 fetch_licitaciones.py --demo
    python3 fetch_licitaciones.py --max-pages 5
    python3 fetch_licitaciones.py --feed-url <URL_ATOM> --output ../frontend/public/licitaciones.json
"""

from __future__ import annotations

import argparse
import html
import json
import logging
import re
import sys
import time
import urllib.error
import urllib.request
import warnings
import xml.etree.ElementTree as ET
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

warnings.filterwarnings("ignore", message="urllib3 v2 only supports OpenSSL")

try:
    import requests  # type: ignore
except ImportError:
    requests = None

# ---------------------------------------------------------------------------
# Configuración y constantes
# ---------------------------------------------------------------------------

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger("liciclara.pipeline")

# Feeds oficiales ATOM de licitaciones abiertas de la PLACSP:
# 1) Perfiles alojados directamente en la PLACSP
DEFAULT_FEED_URL = (
    "https://contrataciondelsectorpublico.gob.es/sindicacion/"
    "sindicacion_643/licitacionesPerfilesContratanteCompleto3.atom"
)
# 2) Plataformas autonómicas y entidades agregadas (Cataluña, País Vasco, Andalucía, etc.)
AGREGADAS_FEED_URL = (
    "https://contrataciondelsectorpublico.gob.es/sindicacion/"
    "sindicacion_1044/PlataformasAgregadasSinMenores.atom"
)

# Namespaces oficiales ATOM + CODICE / PLACE-EXT utilizados por la PLACSP
NAMESPACES: Dict[str, str] = {
    "atom": "http://www.w3.org/2005/Atom",
    "cac-place-ext": "urn:dgpe:names:draft:codice-place-ext:schema:xsd:CommonAggregateComponents-2",
    "cbc-place-ext": "urn:dgpe:names:draft:codice-place-ext:schema:xsd:CommonBasicComponents-2",
    "cac": "urn:dgpe:names:draft:codice:schema:xsd:CommonAggregateComponents-2",
    "cbc": "urn:dgpe:names:draft:codice:schema:xsd:CommonBasicComponents-2",
}

# Estados CODICE considerados abiertos para presentación de ofertas
# PUB = Publicada, AN_PREV = Anuncio previo (se excluye por defecto)
ESTADOS_ABIERTOS = {"PUB", "PUBLICADA", "ABIERTA", "EN PLAZO"}

# Mapeo de prefijos de código postal (2 primeros dígitos) a provincia española
CP_A_PROVINCIA: Dict[str, str] = {
    "01": "Álava",
    "02": "Albacete",
    "03": "Alicante",
    "04": "Almería",
    "05": "Ávila",
    "06": "Badajoz",
    "07": "Illes Balears",
    "08": "Barcelona",
    "09": "Burgos",
    "10": "Cáceres",
    "11": "Cádiz",
    "12": "Castellón",
    "13": "Ciudad Real",
    "14": "Córdoba",
    "15": "A Coruña",
    "16": "Cuenca",
    "17": "Girona",
    "18": "Granada",
    "19": "Guadalajara",
    "20": "Gipuzkoa",
    "21": "Huelva",
    "22": "Huesca",
    "23": "Jaén",
    "24": "León",
    "25": "Lleida",
    "26": "La Rioja",
    "27": "Lugo",
    "28": "Madrid",
    "29": "Málaga",
    "30": "Murcia",
    "31": "Navarra",
    "32": "Ourense",
    "33": "Asturias",
    "34": "Palencia",
    "35": "Las Palmas",
    "36": "Pontevedra",
    "37": "Salamanca",
    "38": "Santa Cruz de Tenerife",
    "39": "Cantabria",
    "40": "Segovia",
    "41": "Sevilla",
    "42": "Soria",
    "43": "Tarragona",
    "44": "Teruel",
    "45": "Toledo",
    "46": "Valencia",
    "47": "Valladolid",
    "48": "Bizkaia",
    "49": "Zamora",
    "50": "Zaragoza",
    "51": "Ceuta",
    "52": "Melilla",
}

# Mapeo de códigos NUTS-3 / NUTS-2 de España a provincia / comunidad
NUTS_A_PROVINCIA: Dict[str, str] = {
    "ES111": "A Coruña",
    "ES112": "Lugo",
    "ES113": "Ourense",
    "ES114": "Pontevedra",
    "ES120": "Asturias",
    "ES130": "Cantabria",
    "ES211": "Álava",
    "ES212": "Gipuzkoa",
    "ES213": "Bizkaia",
    "ES220": "Navarra",
    "ES230": "La Rioja",
    "ES241": "Huesca",
    "ES242": "Teruel",
    "ES243": "Zaragoza",
    "ES300": "Madrid",
    "ES411": "Ávila",
    "ES412": "Burgos",
    "ES413": "León",
    "ES414": "Palencia",
    "ES415": "Salamanca",
    "ES416": "Segovia",
    "ES417": "Soria",
    "ES418": "Valladolid",
    "ES419": "Zamora",
    "ES421": "Albacete",
    "ES422": "Ciudad Real",
    "ES423": "Cuenca",
    "ES424": "Guadalajara",
    "ES425": "Toledo",
    "ES431": "Badajoz",
    "ES432": "Cáceres",
    "ES511": "Barcelona",
    "ES512": "Girona",
    "ES513": "Lleida",
    "ES514": "Tarragona",
    "ES521": "Alicante",
    "ES522": "Castellón",
    "ES523": "Valencia",
    "ES531": "Illes Balears",
    "ES532": "Illes Balears",
    "ES533": "Illes Balears",
    "ES611": "Almería",
    "ES612": "Cádiz",
    "ES613": "Córdoba",
    "ES614": "Granada",
    "ES615": "Huelva",
    "ES616": "Jaén",
    "ES617": "Málaga",
    "ES618": "Sevilla",
    "ES620": "Murcia",
    "ES630": "Ceuta",
    "ES640": "Melilla",
    "ES703": "Santa Cruz de Tenerife",
    "ES704": "Las Palmas",
    "ES705": "Las Palmas",
    "ES706": "Santa Cruz de Tenerife",
    "ES707": "Santa Cruz de Tenerife",
    "ES708": "Las Palmas",
    "ES709": "Santa Cruz de Tenerife",
    # NUTS-2 (Comunidades autónomas como respaldo)
    "ES11": "Galicia",
    "ES12": "Asturias",
    "ES13": "Cantabria",
    "ES21": "País Vasco",
    "ES22": "Navarra",
    "ES23": "La Rioja",
    "ES24": "Aragón",
    "ES30": "Madrid",
    "ES41": "Castilla y León",
    "ES42": "Castilla-La Mancha",
    "ES43": "Extremadura",
    "ES51": "Cataluña",
    "ES52": "Comunitat Valenciana",
    "ES53": "Illes Balears",
    "ES61": "Andalucía",
    "ES62": "Murcia",
    "ES63": "Ceuta",
    "ES64": "Melilla",
    "ES70": "Canarias",
}

# Alias habituales de provincias para normalizar nombres inconsistentes
ALIAS_PROVINCIAS: Dict[str, str] = {
    "vizcaya": "Bizkaia",
    "bizkaia": "Bizkaia",
    "guipuzcoa": "Gipuzkoa",
    "guipúzcoa": "Gipuzkoa",
    "gipuzkoa": "Gipuzkoa",
    "alava": "Álava",
    "araba": "Álava",
    "araba/álava": "Álava",
    "coruña": "A Coruña",
    "la coruña": "A Coruña",
    "a coruña": "A Coruña",
    "orense": "Ourense",
    "gerona": "Girona",
    "lérida": "Lleida",
    "lerida": "Lleida",
    "baleares": "Illes Balears",
    "islas baleares": "Illes Balears",
    "illes balears": "Illes Balears",
    "castellon": "Castellón",
    "castelló": "Castellón",
    "valencia/valència": "Valencia",
    "valència": "Valencia",
    "alicante/alacant": "Alicante",
    "alacant": "Alicante",
    "comunidad de madrid": "Madrid",
    "región de murcia": "Murcia",
    "region de murcia": "Murcia",
    "principado de asturias": "Asturias",
    "comunidad foral de navarra": "Navarra",
    "tenerife": "Santa Cruz de Tenerife",
    "gran canaria": "Las Palmas",
}

# Reglas de clasificación de prefijos CPV a categorías en lenguaje natural.
# Se evalúan por prefijo más largo primero para mayor precisión.
CPV_REGLAS: List[Tuple[str, str]] = [
    # Limpieza, jardinería, residuos y mantenimiento
    ("909", "Limpieza y mantenimiento"),
    ("906", "Limpieza y mantenimiento"),
    ("905", "Limpieza y mantenimiento"),
    ("773", "Limpieza y mantenimiento"),
    ("50", "Limpieza y mantenimiento"),
    # Reformas, construcción e instalaciones
    ("45", "Reformas y obras"),
    # Informática, software, telecomunicaciones y equipamiento TIC
    ("72", "Informática y tecnología"),
    ("48", "Informática y tecnología"),
    ("302", "Informática y tecnología"),
    ("32", "Informática y tecnología"),
    ("642", "Informática y tecnología"),
    # Hostelería, restauración, catering y alimentación
    ("55", "Hostelería y catering"),
    ("15", "Hostelería y catering"),
    # Transporte, mensajería y logística
    ("60", "Transporte y logística"),
    ("63", "Transporte y logística"),
    ("641", "Transporte y logística"),
    # Servicios profesionales, consultoría, formación, arquitectura, salud, cultura
    ("71", "Servicios profesionales"),
    ("73", "Servicios profesionales"),
    ("79", "Servicios profesionales"),
    ("80", "Servicios profesionales"),
    ("85", "Servicios profesionales"),
    ("66", "Servicios profesionales"),
    ("92", "Servicios profesionales"),
    ("75", "Servicios profesionales"),
    # Suministros generales (mobiliario, material sanitario, vehículos, energía, oficina)
    ("03", "Suministros"),
    ("09", "Suministros"),
    ("14", "Suministros"),
    ("16", "Suministros"),
    ("18", "Suministros"),
    ("19", "Suministros"),
    ("22", "Suministros"),
    ("24", "Suministros"),
    ("30", "Suministros"),
    ("31", "Suministros"),
    ("33", "Suministros"),
    ("34", "Suministros"),
    ("35", "Suministros"),
    ("37", "Suministros"),
    ("38", "Suministros"),
    ("39", "Suministros"),
    ("41", "Suministros"),
    ("42", "Suministros"),
    ("43", "Suministros"),
    ("44", "Suministros"),
]

# Ordenamos las reglas CPV por longitud descendente del prefijo
CPV_REGLAS.sort(key=lambda item: len(item[0]), reverse=True)


# ---------------------------------------------------------------------------
# Funciones auxiliares de normalización
# ---------------------------------------------------------------------------


def limpiar_texto(valor: Optional[str]) -> str:
    """Decodifica entidades HTML y elimina espacios redundantes o saltos de línea."""
    if not valor:
        return ""
    return re.sub(r"\s+", " ", html.unescape(valor)).strip()


def normalizar_titulo(titulo: str) -> str:
    """Limpia el título y capitaliza la letra inicial si viene en minúscula."""
    limpio = limpiar_texto(titulo)
    if not limpio:
        return "Contrato sin título"
    if limpio[0].islower():
        return limpio[0].upper() + limpio[1:]
    return limpio


def es_resumen_tecnico_placsp(texto: str) -> bool:
    """Detecta el resumen automático repetitivo de PLACSP ('Id licitación: ...; Estado: PUB')."""
    if not texto:
        return True
    t = texto.strip().lower()
    return t.startswith("id licitación:") or t.startswith("id licitacion:")


def formatear_importe_eur(importe: Optional[float]) -> str:
    """Formatea un importe numérico en euros al estilo español (ej. '42.500 €')."""
    if importe is None:
        return "Sin especificar"
    if abs(importe - round(importe)) < 0.01:
        entero = f"{int(round(importe)):,}".replace(",", ".")
        return f"{entero} €"
    formateado = f"{importe:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
    return f"{formateado} €"


def mapear_categoria_cpv(cpv_codes: List[str], titulo: str = "") -> str:
    """Traduce códigos CPV (o el título como respaldo) a una categoría en lenguaje natural."""
    for codigo in cpv_codes:
        solo_digitos = re.sub(r"\D", "", str(codigo))
        if not solo_digitos:
            continue
        for prefijo, categoria in CPV_REGLAS:
            if solo_digitos.startswith(prefijo):
                return categoria

    # Respaldo semántico ligero por palabras clave del título si no hay CPV válido
    t = titulo.lower()
    if any(p in t for p in ("obra", "reforma", "paviment", "rehabilit", "asfalt", "construc")):
        return "Reformas y obras"
    if any(p in t for p in ("limpieza", "mantenimiento", "jardiner", "conserjer", "desinfecc")):
        return "Limpieza y mantenimiento"
    if any(p in t for p in ("software", "informátic", "informatic", "cibersegur", "web", "nube", "licencias")):
        return "Informática y tecnología"
    if any(p in t for p in ("catering", "comedor", "cafetería", "cafeteria", "hosteler", "alimentos")):
        return "Hostelería y catering"
    if any(p in t for p in ("transporte", "autobús", "autobus", "mudanza", "mensajer", "logística")):
        return "Transporte y logística"
    if any(p in t for p in ("suministro", "adquisición", "adquisicion", "mobiliario", "vestuario", "vehículo")):
        return "Suministros"
    if any(p in t for p in ("consultor", "auditor", "formación", "formacion", "arquitect", "asesor", "diseño", "comunicación")):
        return "Servicios profesionales"
    return "Otros"


def parsear_fecha_iso(valor: Optional[str]) -> Optional[str]:
    """Convierte cadenas de fecha/hora XML o ISO a formato YYYY-MM-DD."""
    if not valor:
        return None
    texto = valor.strip()
    match = re.search(r"(\d{4}-\d{2}-\d{2})", texto)
    if match:
        candidata = match.group(1)
        try:
            date.fromisoformat(candidata)
            return candidata
        except ValueError:
            return None
    return None


def normalizar_provincia(
    nuts: Optional[str] = None,
    codigo_postal: Optional[str] = None,
    subentidad: Optional[str] = None,
    texto_respaldo: str = "",
) -> str:
    """Detecta y normaliza la provincia o comunidad autónoma española."""
    if nuts:
        nuts_limpio = nuts.strip().upper()
        if nuts_limpio in NUTS_A_PROVINCIA:
            return NUTS_A_PROVINCIA[nuts_limpio]
        if len(nuts_limpio) >= 4 and nuts_limpio[:4] in NUTS_A_PROVINCIA:
            return NUTS_A_PROVINCIA[nuts_limpio[:4]]

    if codigo_postal:
        digitos = re.sub(r"\D", "", codigo_postal)
        if len(digitos) >= 2 and digitos[:2] in CP_A_PROVINCIA:
            return CP_A_PROVINCIA[digitos[:2]]

    if subentidad:
        limpio = limpiar_texto(subentidad)
        clave = limpio.lower()
        if clave in ALIAS_PROVINCIAS:
            return ALIAS_PROVINCIAS[clave]
        for prov in CP_A_PROVINCIA.values():
            if prov.lower() == clave or prov.lower() in clave:
                return prov
        if limpio and limpio.lower() not in ("españa", "spain", "es"):
            return limpio

    # Último intento: buscar mención de provincia en el organismo o ciudad
    if texto_respaldo:
        texto_lower = texto_respaldo.lower()
        for alias, prov in ALIAS_PROVINCIAS.items():
            if re.search(rf"\b{re.escape(alias)}\b", texto_lower):
                return prov
        for prov in CP_A_PROVINCIA.values():
            if re.search(rf"\b{re.escape(prov.lower())}\b", texto_lower):
                return prov

    return "Ámbito estatal / Otras"


def extraer_float(texto: Optional[str]) -> Optional[float]:
    """Convierte un valor numérico XML a float seguro."""
    if not texto:
        return None
    try:
        valor = float(texto.strip().replace(",", "."))
        return round(valor, 2) if valor >= 0 else None
    except ValueError:
        return None


# ---------------------------------------------------------------------------
# Parser XML/ATOM (CODICE - Plataforma de Contratación del Sector Público)
# ---------------------------------------------------------------------------


def _find_text(elemento: Optional[ET.Element], xpath: str) -> Optional[str]:
    """Busca el texto de un subelemento respetando los namespaces CODICE/ATOM."""
    if elemento is None:
        return None
    nodo = elemento.find(xpath, NAMESPACES)
    if nodo is not None and nodo.text:
        return limpiar_texto(nodo.text)
    return None


def parsear_entrada_atom(entry: ET.Element, hoy: date) -> Optional[Dict[str, Any]]:
    """
    Extrae y normaliza una entrada `<atom:entry>` del feed de la PLACSP.
    Devuelve None si la licitación no está abierta o su plazo ya ha vencido.
    """
    cfs = entry.find("cac-place-ext:ContractFolderStatus", NAMESPACES)

    # 1. Estado del expediente
    estado_raw = _find_text(cfs, "cbc-place-ext:ContractFolderStatusCode") or ""
    estado_upper = estado_raw.upper()
    if estado_upper and estado_upper not in ESTADOS_ABIERTOS:
        return None

    # 2. Fecha límite de presentación de ofertas
    fecha_limite_raw = (
        _find_text(
            cfs,
            "cac:TenderingProcess/cac:TenderSubmissionDeadlinePeriod/cbc:EndDate",
        )
        or _find_text(
            cfs,
            "cac:TenderingProcess/cac:ParticipationRequestReceptionPeriod/cbc:EndDate",
        )
    )
    fecha_limite = parsear_fecha_iso(fecha_limite_raw)

    # Descartamos licitaciones cuyo plazo ya expiró
    if fecha_limite:
        try:
            if date.fromisoformat(fecha_limite) < hoy:
                return None
        except ValueError:
            pass

    # 3. Identificador y título
    expediente_id = (
        _find_text(cfs, "cbc:ContractFolderID")
        or _find_text(entry, "atom:id")
        or ""
    )
    if "/" in expediente_id and expediente_id.startswith("http"):
        expediente_id = expediente_id.rstrip("/").split("/")[-1]

    titulo = normalizar_titulo(
        _find_text(cfs, "cac:ProcurementProject/cbc:Name")
        or _find_text(entry, "atom:title")
        or "Contrato sin título"
    )

    nota_proyecto = _find_text(cfs, "cac:ProcurementProject/cbc:Note") or ""
    resumen_atom = _find_text(entry, "atom:summary") or ""
    if nota_proyecto and nota_proyecto.lower() != titulo.lower():
        resumen = nota_proyecto
    elif resumen_atom and not es_resumen_tecnico_placsp(resumen_atom) and resumen_atom.lower() != titulo.lower():
        resumen = resumen_atom
    else:
        resumen = ""

    # 4. Órgano de contratación y ubicación
    organismo = (
        _find_text(
            cfs,
            "cac-place-ext:LocatedContractingParty/cac:Party/cac:PartyName/cbc:Name",
        )
        or "Órgano de contratación no especificado"
    )

    municipio = (
        _find_text(
            cfs,
            "cac:ProcurementProject/cac:RealizedLocation/cac:Address/cbc:CityName",
        )
        or _find_text(
            cfs,
            "cac-place-ext:LocatedContractingParty/cac:Party/cac:PostalAddress/cbc:CityName",
        )
        or ""
    )

    nuts = _find_text(
        cfs,
        "cac:ProcurementProject/cac:RealizedLocation/cbc:CountrySubentityCode",
    )
    subentidad = _find_text(
        cfs,
        "cac:ProcurementProject/cac:RealizedLocation/cbc:CountrySubentity",
    )
    codigo_postal = (
        _find_text(
            cfs,
            "cac:ProcurementProject/cac:RealizedLocation/cac:Address/cbc:PostalZone",
        )
        or _find_text(
            cfs,
            "cac-place-ext:LocatedContractingParty/cac:Party/cac:PostalAddress/cbc:PostalZone",
        )
    )

    provincia = normalizar_provincia(
        nuts=nuts,
        codigo_postal=codigo_postal,
        subentidad=subentidad,
        texto_respaldo=f"{organismo} {municipio}",
    )

    # 5. Importe (preferimos presupuesto base sin IVA > 0; si es 0 o falta, buscamos alternativas)
    importe_sin_iva = extraer_float(
        _find_text(cfs, "cac:ProcurementProject/cac:BudgetAmount/cbc:TaxExclusiveAmount")
    )
    importe_con_iva = extraer_float(
        _find_text(cfs, "cac:ProcurementProject/cac:BudgetAmount/cbc:TotalAmount")
    )
    valor_estimado = extraer_float(
        _find_text(
            cfs,
            "cac:ProcurementProject/cac:BudgetAmount/cbc:EstimatedOverallContractAmount",
        )
    )

    if importe_sin_iva is not None and importe_sin_iva > 0:
        importe = importe_sin_iva
        iva_incluido = False
    elif valor_estimado is not None and valor_estimado > 0:
        importe = valor_estimado
        iva_incluido = False
    elif importe_con_iva is not None and importe_con_iva > 0:
        importe = importe_con_iva
        iva_incluido = True
    else:
        importe = None
        iva_incluido = False

    # 6. Códigos CPV y categoría en lenguaje natural
    cpv_lista: List[str] = []
    if cfs is not None:
        for nodo_cpv in cfs.findall(
            "cac:ProcurementProject/cac:RequiredCommodityClassification/cbc:ItemClassificationCode",
            NAMESPACES,
        ):
            if nodo_cpv.text:
                cod = limpiar_texto(nodo_cpv.text)
                if cod and cod not in cpv_lista:
                    cpv_lista.append(cod)

    categoria = mapear_categoria_cpv(cpv_lista, titulo=titulo)

    # 7. Fecha de publicación
    fecha_publicacion = (
        parsear_fecha_iso(_find_text(entry, "atom:updated"))
        or parsear_fecha_iso(_find_text(entry, "atom:published"))
        or hoy.isoformat()
    )

    # 8. URL oficial del expediente
    url_oficial = ""
    for link in entry.findall("atom:link", NAMESPACES):
        rel = link.attrib.get("rel", "alternate")
        href = link.attrib.get("href", "").strip()
        if href and rel == "alternate":
            url_oficial = href
            break
        if href and not url_oficial:
            url_oficial = href

    if not url_oficial:
        url_oficial = "https://contrataciondelestado.es/wps/portal/licitaciones"

    return {
        "id": expediente_id or f"EXP-{abs(hash(titulo + organismo)) % 10**8}",
        "titulo": titulo,
        "resumen": resumen,
        "organismo": organismo,
        "municipio": municipio,
        "provincia": provincia,
        "importe": importe,
        "importe_formateado": formatear_importe_eur(importe),
        "iva_incluido": iva_incluido,
        "cpv": cpv_lista,
        "categoria": categoria,
        "fecha_publicacion": fecha_publicacion,
        "fecha_limite": fecha_limite,
        "estado": "Abierta",
        "url_oficial": url_oficial,
    }


def descargar_xml(url: str, timeout: int = 25) -> bytes:
    """Descarga una página del feed ATOM usando requests o urllib como respaldo."""
    headers = {
        "User-Agent": "LiciClara/1.0 (+https://contrataciondelsectorpublico.gob.es; Datos Abiertos)",
        "Accept": "application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
    }
    if requests is not None:
        resp = requests.get(url, headers=headers, timeout=timeout)
        resp.raise_for_status()
        return resp.content

    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def descargar_xml_con_reintentos(url: str, timeout: int = 45, intentos: int = 3) -> bytes:
    """Descarga una página del feed reintentando ante fallos transitorios.

    Hasta 3 intentos por página, con esperas de 5 y 10 segundos entre ellos.
    Si todos fallan, relanza el último error para que el comportamiento
    actual (registrar el error y, sin licitaciones, salir con código 1
    gracias a --no-fallback) se mantenga intacto.
    """
    for intento in range(1, intentos + 1):
        try:
            return descargar_xml(url, timeout=timeout)
        except Exception as exc:
            if intento == intentos:
                raise
            espera = 5 * (2 ** (intento - 1))
            logger.warning(
                "Intento %d/%d de descarga falló (%s); reintento en %d s",
                intento,
                intentos,
                exc,
                espera,
            )
            time.sleep(espera)


def parsear_feed_xml(xml_bytes: bytes, hoy: Optional[date] = None) -> Tuple[List[Dict[str, Any]], Optional[str]]:
    """
    Parsea un documento XML ATOM de la PLACSP.
    Retorna (lista_licitaciones_abiertas, url_siguiente_pagina).
    """
    hoy = hoy or date.today()
    root = ET.fromstring(xml_bytes)

    licitaciones: List[Dict[str, Any]] = []
    for entry in root.findall("atom:entry", NAMESPACES):
        normalizada = parsear_entrada_atom(entry, hoy=hoy)
        if normalizada is not None:
            licitaciones.append(normalizada)

    next_url: Optional[str] = None
    for link in root.findall("atom:link", NAMESPACES):
        if link.attrib.get("rel") == "next":
            href = link.attrib.get("href", "").strip()
            if href:
                next_url = href
                break

    return licitaciones, next_url


def descargar_desde_placsp(
    feed_urls: List[str],
    max_pages: int = 3,
    timeout: int = 45,
) -> List[Dict[str, Any]]:
    """Descarga y consolida licitaciones abiertas recorriendo uno o más feeds ATOM de la PLACSP."""
    hoy = date.today()
    vistas: Dict[str, Dict[str, Any]] = {}
    errores: List[str] = []

    for indice_feed, feed_url in enumerate(feed_urls, start=1):
        url_actual: Optional[str] = feed_url
        for pagina in range(1, max_pages + 1):
            if not url_actual:
                break
            logger.info(
                "Feed %d/%d · Descargando página %d/%d: %s",
                indice_feed,
                len(feed_urls),
                pagina,
                max_pages,
                url_actual,
            )
            try:
                xml_bytes = descargar_xml_con_reintentos(url_actual, timeout=timeout)
                lote, next_url = parsear_feed_xml(xml_bytes, hoy=hoy)
                logger.info(
                    "  → %d licitaciones abiertas encontradas en la página %d",
                    len(lote),
                    pagina,
                )
                for lic in lote:
                    clave = f"{lic['id']}::{lic['organismo']}"
                    vistas[clave] = lic
                url_actual = next_url
            except Exception as exc:
                logger.warning("  ⚠️ Error en feed %d página %d: %s", indice_feed, pagina, exc)
                errores.append(str(exc))
                break

    if not vistas and errores:
        raise RuntimeError(errores[0])

    resultado = list(vistas.values())
    resultado.sort(key=lambda item: (item["fecha_limite"] or "9999-12-31", -(item["importe"] or 0)))
    return resultado


# ---------------------------------------------------------------------------
# Generador de datos realistas en modo --demo
# ---------------------------------------------------------------------------


def generar_licitaciones_demo(hoy: Optional[date] = None) -> List[Dict[str, Any]]:
    """
    Genera un conjunto realista de 24 licitaciones abiertas repartidas por distintas
    provincias, municipios, importes y sectores para pruebas inmediatas o modo respaldo.
    """
    hoy = hoy or date.today()

    def f_pub(dias_atras: int) -> str:
        return (hoy - timedelta(days=dias_atras)).isoformat()

    def f_lim(dias_adelante: int) -> str:
        return (hoy + timedelta(days=dias_adelante)).isoformat()

    plantillas: List[Dict[str, Any]] = [
        {
            "id": "CON/2026/0412",
            "titulo": "Reforma integral de aseos y accesibilidad en el Centro Cultural La Vaguada",
            "resumen": "Adecuación de aseos para personas con movilidad reducida, renovación de fontanería, alicatados y carpintería interior.",
            "organismo": "Ayuntamiento de Madrid - Distrito de Fuencarral-El Pardo",
            "municipio": "Madrid",
            "provincia": "Madrid",
            "importe": 38400.0,
            "cpv": ["45212300", "45330000"],
            "dias_pub": 6,
            "dias_lim": 2,
        },
        {
            "id": "EXP-BCN-2026-883",
            "titulo": "Servicio de mantenimiento preventivo y correctivo de climatización en escuelas infantiles municipales",
            "resumen": "Revisión trimestral de equipos de aire acondicionado, calderas y ventilación en 9 centros educativos de titularidad municipal.",
            "organismo": "Institut Municipal d'Educació de Barcelona",
            "municipio": "Barcelona",
            "provincia": "Barcelona",
            "importe": 46800.0,
            "cpv": ["50730000", "50720000"],
            "dias_pub": 8,
            "dias_lim": 4,
        },
        {
            "id": "CM-VAL-2026-119",
            "titulo": "Diseño, desarrollo y accesibilidad WCAG 2.1 del portal web de turismo local",
            "resumen": "Renovación del portal municipal con gestor de contenidos autoadministrable, mapa interactivo de rutas y versión multiidioma.",
            "organismo": "Ayuntamiento de Gandia",
            "municipio": "Gandia",
            "provincia": "Valencia",
            "importe": 14200.0,
            "cpv": ["72413000", "72212224"],
            "dias_pub": 4,
            "dias_lim": 1,
        },
        {
            "id": "SEV-2026-0094",
            "titulo": "Suministro de mobiliario ergonómico y puestos de trabajo para biblioteca municipal",
            "resumen": "Entrega e instalación de 60 sillas ergonómicas, 14 mesas de estudio con electrificación y estanterías metálicas ignífugas.",
            "organismo": "Ayuntamiento de Dos Hermanas",
            "municipio": "Dos Hermanas",
            "provincia": "Sevilla",
            "importe": 27950.0,
            "cpv": ["39155000", "39130000"],
            "dias_pub": 5,
            "dias_lim": 9,
        },
        {
            "id": "MAL-OBR-2026-305",
            "titulo": "Reparación de cubierta e impermeabilización del pabellón polideportivo municipal",
            "resumen": "Sustitución de paneles sándwich deteriorados, sellado de canalones y tratamiento impermeabilizante de 1.150 m².",
            "organismo": "Ayuntamiento de Vélez-Málaga",
            "municipio": "Vélez-Málaga",
            "provincia": "Málaga",
            "importe": 89500.0,
            "cpv": ["45261910", "45261420"],
            "dias_pub": 10,
            "dias_lim": 6,
        },
        {
            "id": "BIZ-2026-541",
            "titulo": "Servicio de limpieza diaria y desinfección de edificios administrativos y juzgado de paz",
            "resumen": "Limpieza ordinaria de oficinas, cristales y zonas comunes con productos ecológicos certificados (etiqueta ecológica europea).",
            "organismo": "Ayuntamiento de Getxo",
            "municipio": "Getxo",
            "provincia": "Bizkaia",
            "importe": 64300.0,
            "cpv": ["90911200", "90919200"],
            "dias_pub": 7,
            "dias_lim": 12,
        },
        {
            "id": "ZAR-CAT-2026-077",
            "titulo": "Servicio de catering y cafés saludables para jornadas técnicas de emprendimiento",
            "resumen": "Preparación y montaje de 12 servicios de desayuno y comida tipo cóctel para entre 60 y 120 asistentes a lo largo del semestre.",
            "organismo": "Diputación Provincial de Zaragoza",
            "municipio": "Zaragoza",
            "provincia": "Zaragoza",
            "importe": 13800.0,
            "cpv": ["55520000", "55521200"],
            "dias_pub": 3,
            "dias_lim": 3,
        },
        {
            "id": "COR-TRA-2026-210",
            "titulo": "Servicio de transporte discrecional en autobús para actividades deportivas escolares",
            "resumen": "Desplazamientos interurbanos en autocares de 35 y 55 plazas adaptados para escolares durante el curso deportivo provincial.",
            "organismo": "Concello de Santiago de Compostela",
            "municipio": "Santiago de Compostela",
            "provincia": "A Coruña",
            "importe": 42600.0,
            "cpv": ["60172000", "60140000"],
            "dias_pub": 9,
            "dias_lim": 11,
        },
        {
            "id": "ALI-SER-2026-612",
            "titulo": "Asistencia técnica para auditoría energética de alumbrado público y edificios municipales",
            "resumen": "Inventario de puntos de luz, medición de consumos, propuesta de sustitución a LED y memoria para subvenciones IDAE.",
            "organismo": "Ayuntamiento de Elche",
            "municipio": "Elche",
            "provincia": "Alicante",
            "importe": 21500.0,
            "cpv": ["71314300", "71314200"],
            "dias_pub": 2,
            "dias_lim": 14,
        },
        {
            "id": "MUR-TIC-2026-148",
            "titulo": "Suministro e instalación de 35 ordenadores portátiles y licencias ofimáticas para teletrabajo",
            "resumen": "Equipos portátiles profesionales con garantía in situ de 3 años, bases dock USB-C y configuración inicial en dominio.",
            "organismo": "Ayuntamiento de Cartagena",
            "municipio": "Cartagena",
            "provincia": "Murcia",
            "importe": 44900.0,
            "cpv": ["30213100", "48000000"],
            "dias_pub": 6,
            "dias_lim": 5,
        },
        {
            "id": "LPA-LIM-2026-039",
            "titulo": "Conservación, poda y mantenimiento de zonas verdes y parques infantiles del casco urbano",
            "resumen": "Siega, poda en altura, revisión de riego por goteo y reposición de planta de temporada en 14 parques municipales.",
            "organismo": "Ayuntamiento de Telde",
            "municipio": "Telde",
            "provincia": "Las Palmas",
            "importe": 78200.0,
            "cpv": ["77311000", "77340000"],
            "dias_pub": 11,
            "dias_lim": 16,
        },
        {
            "id": "AST-SUM-2026-402",
            "titulo": "Suministro de vestuario laboral y equipos de protección individual (EPI) para brigada de obras",
            "resumen": "Calzado de seguridad S3, ropa de alta visibilidad, guantes anticorte y prendas impermeables para 45 operarios.",
            "organismo": "Ayuntamiento de Avilés",
            "municipio": "Avilés",
            "provincia": "Asturias",
            "importe": 14850.0,
            "cpv": ["18100000", "18143000"],
            "dias_pub": 4,
            "dias_lim": 7,
        },
        {
            "id": "VLL-PRO-2026-195",
            "titulo": "Impartición de talleres prácticos de digitalización y facturación electrónica para pymes locales",
            "resumen": "Ciclo de 10 talleres presenciales y mentorías individuales dirigidas a autónomos y comercios del municipio.",
            "organismo": "Agencia de Innovación y Desarrollo Económico de Valladolid",
            "municipio": "Valladolid",
            "provincia": "Valladolid",
            "importe": 12900.0,
            "cpv": ["80530000", "80500000"],
            "dias_pub": 1,
            "dias_lim": 2,
        },
        {
            "id": "NAV-OBR-2026-520",
            "titulo": "Mejora de señalización horizontal, pasos elevados y calmado de tráfico en entorno escolar",
            "resumen": "Pintado termoplástico, colocación de reductores de velocidad homologados y balizas solares en 4 colegios públicos.",
            "organismo": "Ayuntamiento de Tudela",
            "municipio": "Tudela",
            "provincia": "Navarra",
            "importe": 34700.0,
            "cpv": ["45233221", "45233290"],
            "dias_pub": 5,
            "dias_lim": 10,
        },
        {
            "id": "GRA-CAT-2026-088",
            "titulo": "Explotación y servicio de cafetería-comedor del Centro Cívico Zaidín",
            "resumen": "Servicio diario de desayunos y menús del día a precios regulados para personas mayores y usuarios del centro.",
            "organismo": "Ayuntamiento de Granada",
            "municipio": "Granada",
            "provincia": "Granada",
            "importe": 52000.0,
            "cpv": ["55330000", "55512000"],
            "dias_pub": 12,
            "dias_lim": 18,
        },
        {
            "id": "BAL-TIC-2026-264",
            "titulo": "Servicio de soporte técnico, copias de seguridad en la nube y ciberseguridad ENS básico",
            "resumen": "Monitorización de servidores municipales, backup inmutable diario y adecuación documental al Esquema Nacional de Seguridad.",
            "organismo": "Ajuntament de Manacor",
            "municipio": "Manacor",
            "provincia": "Illes Balears",
            "importe": 31500.0,
            "cpv": ["72250000", "72222300"],
            "dias_pub": 3,
            "dias_lim": 6,
        },
        {
            "id": "PON-TRA-2026-173",
            "titulo": "Servicio de mudanza, embalaje y traslado de archivo administrativo municipal",
            "resumen": "Clasificación, embalaje en cajas normalizadas y traslado de 1.800 cajas de documentación a la nueva sede administrativa.",
            "organismo": "Deputación de Pontevedra",
            "municipio": "Pontevedra",
            "provincia": "Pontevedra",
            "importe": 11400.0,
            "cpv": ["63100000", "60100000"],
            "dias_pub": 2,
            "dias_lim": 4,
        },
        {
            "id": "TAR-SUM-2026-319",
            "titulo": "Suministro de señalética turística exterior en acero corten y paneles interpretativos",
            "resumen": "Fabricación y entrega de 28 tótems informativos con código QR y lectura en braille para el casco histórico.",
            "organismo": "Ajuntament de Reus",
            "municipio": "Reus",
            "provincia": "Tarragona",
            "importe": 24600.0,
            "cpv": ["34992200", "44423400"],
            "dias_pub": 7,
            "dias_lim": 13,
        },
        {
            "id": "CAN-PRO-2026-061",
            "titulo": "Redacción de proyecto básico y dirección de obra para rehabilitación de mercado municipal",
            "resumen": "Servicios de arquitectura e ingeniería para renovar la cubierta, eficiencia energética y puestos comerciales del mercado.",
            "organismo": "Ayuntamiento de Torrelavega",
            "municipio": "Torrelavega",
            "provincia": "Cantabria",
            "importe": 58900.0,
            "cpv": ["71221000", "71240000"],
            "dias_pub": 14,
            "dias_lim": 21,
        },
        {
            "id": "MAD-OTR-2026-709",
            "titulo": "Producción técnica, sonido e iluminación para el ciclo cultural de verano en plazas",
            "resumen": "Alquiler y operación de escenarios modulares, equipos de sonido PA, iluminación escénica y generadores insonorizados.",
            "organismo": "Ayuntamiento de Alcalá de Henares",
            "municipio": "Alcalá de Henares",
            "provincia": "Madrid",
            "importe": 73500.0,
            "cpv": ["92312000", "31527260"],
            "dias_pub": 6,
            "dias_lim": 15,
        },
        {
            "id": "TOL-OBR-2026-144",
            "titulo": "Sustitución de luminarias exteriores por tecnología LED en el polígono industrial",
            "resumen": "Suministro e instalación de 145 luminarias LED de bajo consumo con telegestión punto a punto y cuadros de mando.",
            "organismo": "Ayuntamiento de Talavera de la Reina",
            "municipio": "Talavera de la Reina",
            "provincia": "Toledo",
            "importe": 118400.0,
            "cpv": ["45316110", "31520000"],
            "dias_pub": 10,
            "dias_lim": 19,
        },
        {
            "id": "BAD-PRO-2026-228",
            "titulo": "Servicio de fotografía, vídeo promocional y diseño gráfico de campañas municipales",
            "resumen": "Cobertura audiovisual de eventos institucionales, edición de piezas para redes sociales y maquetación de folletos.",
            "organismo": "Ayuntamiento de Mérida",
            "municipio": "Mérida",
            "provincia": "Badajoz",
            "importe": 14500.0,
            "cpv": ["79961000", "79822500"],
            "dias_pub": 2,
            "dias_lim": 3,
        },
        {
            "id": "GIP-LIM-2026-490",
            "titulo": "Control integrado de plagas (desratización, desinsectación y legionela) en instalaciones públicas",
            "resumen": "Plan preventivo anual y actuaciones de choque en centros deportivos, colegios y red de alcantarillado.",
            "organismo": "Ayuntamiento de Irun",
            "municipio": "Irun",
            "provincia": "Gipuzkoa",
            "importe": 18750.0,
            "cpv": ["90922000", "90921000"],
            "dias_pub": 5,
            "dias_lim": 8,
        },
        {
            "id": "VAL-OTR-2026-831",
            "titulo": "Servicio de mediación y dinamización de actividades juveniles en centros municipales",
            "resumen": "Programación semanal de talleres creativos, acompañamiento juvenil y apertura de espacios de ocio saludable los fines de semana.",
            "organismo": "Ayuntamiento de Paterna",
            "municipio": "Paterna",
            "provincia": "Valencia",
            "importe": 96200.0,
            "cpv": ["98390000"],
            "dias_pub": 9,
            "dias_lim": 24,
        },
    ]

    licitaciones: List[Dict[str, Any]] = []
    for item in plantillas:
        importe = item["importe"]
        cpv = item["cpv"]
        licitaciones.append(
            {
                "id": item["id"],
                "titulo": item["titulo"],
                "resumen": item["resumen"],
                "organismo": item["organismo"],
                "municipio": item["municipio"],
                "provincia": item["provincia"],
                "importe": importe,
                "importe_formateado": formatear_importe_eur(importe),
                "iva_incluido": False,
                "cpv": cpv,
                "categoria": mapear_categoria_cpv(cpv, titulo=item["titulo"]),
                "fecha_publicacion": f_pub(item["dias_pub"]),
                "fecha_limite": f_lim(item["dias_lim"]),
                "estado": "Abierta",
                "url_oficial": (
                    "https://contrataciondelestado.es/wps/portal/"
                    f"!ut/p/b0/licitaciones?expediente={item['id']}"
                ),
            }
        )

    licitaciones.sort(key=lambda x: (x["fecha_limite"] or "9999-12-31", -(x["importe"] or 0)))
    return licitaciones


# ---------------------------------------------------------------------------
# Guardado y CLI
# ---------------------------------------------------------------------------


def guardar_json(
    licitaciones: List[Dict[str, Any]],
    rutas_salida: List[Path],
    fuente: str,
) -> None:
    """Escribe el archivo JSON optimizado en una o varias rutas de destino."""
    payload = {
        "generado_en": datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds"),
        "fuente": fuente,
        "total": len(licitaciones),
        "licitaciones": licitaciones,
    }
    contenido = json.dumps(payload, ensure_ascii=False, indent=2)

    for ruta in rutas_salida:
        ruta.parent.mkdir(parents=True, exist_ok=True)
        ruta.write_text(contenido, encoding="utf-8")
        logger.info("Archivo guardado correctamente en %s (%d licitaciones)", ruta, len(licitaciones))


def construir_parser_cli() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description=(
            "Descarga y normaliza licitaciones públicas abiertas de España (PLACSP ATOM/CODICE) "
            "para la aplicación web LiciClara."
        )
    )
    parser.add_argument(
        "--demo",
        action="store_true",
        help="Genera un conjunto realista de 24 licitaciones de ejemplo sin consultar internet.",
    )
    parser.add_argument(
        "--feed-url",
        default=None,
        help=(
            "URL personalizada de un feed oficial ATOM/XML de la PLACSP. "
            "Si se omite, combina el feed estatal/local (sindicacion_643) y el de plataformas agregadas (sindicacion_1044)."
        ),
    )
    parser.add_argument(
        "--solo-principal",
        action="store_true",
        help="Descarga únicamente el feed principal (sindicacion_643) sin consultar plataformas agregadas.",
    )
    parser.add_argument(
        "--max-pages",
        type=int,
        default=3,
        help="Número máximo de páginas ATOM a recorrer por feed (por defecto: 3).",
    )
    parser.add_argument(
        "--timeout",
        type=int,
        default=45,
        help="Tiempo máximo de espera en segundos por cada petición HTTP (por defecto: 45).",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=None,
        help=(
            "Ruta de salida personalizada para licitaciones.json. "
            "Si se omite, guarda en data_pipeline/licitaciones.json y frontend/public/licitaciones.json."
        ),
    )
    parser.add_argument(
        "--no-fallback",
        action="store_true",
        help="No usar datos demo automáticamente si falla la descarga del feed oficial.",
    )
    return parser


def main(argv: Optional[List[str]] = None) -> int:
    parser = construir_parser_cli()
    args = parser.parse_args(argv)

    script_dir = Path(__file__).resolve().parent
    project_root = script_dir.parent

    if args.output is not None:
        rutas_salida = [args.output.resolve()]
    else:
        rutas_salida = [
            script_dir / "licitaciones.json",
            project_root / "frontend" / "public" / "licitaciones.json",
        ]

    if args.demo:
        logger.info("Ejecutando en modo --demo (generando datos realistas de prueba)...")
        licitaciones = generar_licitaciones_demo()
        guardar_json(licitaciones, rutas_salida, fuente="demo")
        return 0

    if args.feed_url:
        feed_urls = [args.feed_url]
    elif args.solo_principal:
        feed_urls = [DEFAULT_FEED_URL]
    else:
        feed_urls = [DEFAULT_FEED_URL, AGREGADAS_FEED_URL]

    try:
        licitaciones = descargar_desde_placsp(
            feed_urls=feed_urls,
            max_pages=max(1, args.max_pages),
            timeout=max(5, args.timeout),
        )
        if not licitaciones:
            raise RuntimeError("El feed oficial no devolvió licitaciones abiertas vigentes.")
        guardar_json(licitaciones, rutas_salida, fuente="placsp_atom")
        return 0
    except Exception as exc:
        logger.error("No se pudo actualizar desde el feed oficial de la PLACSP: %s", exc)
        if args.no_fallback:
            logger.error("Modo --no-fallback activo; abortando sin sobrescribir archivos.")
            return 1
        logger.warning("Activando modo seguro (fallback) con datos realistas de demostración...")
        licitaciones = generar_licitaciones_demo()
        guardar_json(licitaciones, rutas_salida, fuente="demo_fallback")
        return 0


if __name__ == "__main__":
    sys.exit(main())
