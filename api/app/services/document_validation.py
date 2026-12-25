"""Bound work before persisting or parsing an Office upload."""
from io import BytesIO
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile

from defusedxml.ElementTree import fromstring

WORD = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
MAIN = "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"


def validate_docx(content: bytes) -> bool:
    if not content.startswith(b"PK\x03\x04"):
        return False
    try:
        with ZipFile(BytesIO(content)) as archive:
            entries = archive.infolist()
            if len(entries) > 512 or sum(i.file_size for i in entries) > 32 * 1024**2:
                return False
            seen = set()
            for item in entries:
                name = item.filename.casefold()
                if (name in seen or name.startswith("/") or ".." in name.split("/")
                        or "\\" in name or ":" in name or item.flag_bits & 1
                        or item.compress_type not in (ZIP_STORED, ZIP_DEFLATED)
                        or item.file_size > 12 * 1024**2
                        or item.file_size > 200 * max(1, item.compress_size)
                        or name.endswith((".bin", ".exe", ".zip")) or name.startswith("word/embeddings/")):
                    return False
                seen.add(name)
                if name.endswith((".xml", ".rels")):
                    xml = archive.read(item)
                    if len(xml) > 6 * 1024**2:
                        return False
                    root = fromstring(xml, forbid_dtd=True)
                    if name == "word/document.xml" and (
                        root.tag != f"{{{WORD}}}document" or root.find(f"{{{WORD}}}body") is None
                    ):
                        return False
                    if name == "[content_types].xml" and not any(
                        node.get("PartName") == "/word/document.xml" and node.get("ContentType") == MAIN
                        for node in root
                    ):
                        return False
            return {"[Content_Types].xml", "word/document.xml"}.issubset(archive.namelist())
    except Exception:
        # Malformed ZIP, invalid CRC or unsafe XML. Never log document content.
        return False
