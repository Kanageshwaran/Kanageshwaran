"""Fail builds containing EXIF GPS pointers or obvious XMP GPS coordinate fields.
No coordinates or image contents are printed. Standard-library only.
"""
from pathlib import Path
import argparse
import re
import struct
import subprocess
import sys

GPS_XMP = re.compile(rb'(?i)(?:gpslatitude|gpslongitude|gpsposition)\s*(?:=|>)')

def tiff_has_gps(payload):
    if payload.startswith(b"Exif\x00\x00"):
        payload = payload[6:]
    if len(payload) < 8 or payload[:2] not in (b"II", b"MM"):
        raise ValueError("invalid EXIF header")
    endian = "<" if payload[:2] == b"II" else ">"
    def u16(off):
        return struct.unpack_from(endian+"H", payload, off)[0]
    def u32(off):
        return struct.unpack_from(endian+"I", payload, off)[0]
    if u16(2) != 42:
        raise ValueError("unsupported TIFF magic")
    offset = u32(4)
    visited = set()
    while offset and offset not in visited:
        visited.add(offset)
        count = u16(offset)
        for i in range(count):
            entry = offset + 2 + i * 12
            if u16(entry) == 34853:
                return True
        offset = u32(offset + 2 + count * 12)
    return False

def image_gps(data):
    if data.startswith(b"\xff\xd8"):
        pos = 2
        while pos < len(data):
            if data[pos] != 255:
                raise ValueError("invalid JPEG marker")
            while pos < len(data) and data[pos] == 255:
                pos += 1
            marker = data[pos]; pos += 1
            if marker in (0xDA, 0xD9):
                return False
            if marker in (0x01, *range(0xD0, 0xD8)):
                continue
            size = int.from_bytes(data[pos:pos+2], "big")
            if size < 2 or pos + size > len(data):
                raise ValueError("invalid JPEG segment")
            payload = data[pos+2:pos+size]
            if marker == 0xE1:
                if payload.startswith(b"Exif\x00\x00") and tiff_has_gps(payload):
                    return True
                if GPS_XMP.search(payload):
                    return True
            pos += size
        return False
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        pos = 8
        while pos + 12 <= len(data):
            n = int.from_bytes(data[pos:pos+4], "big")
            kind = data[pos+4:pos+8]; payload = data[pos+8:pos+8+n]
            if pos + n + 12 > len(data): raise ValueError("invalid PNG chunk")
            if kind == b"eXIf" and tiff_has_gps(payload): return True
            if kind in (b"iTXt", b"tEXt") and GPS_XMP.search(payload): return True
            pos += n + 12
        return False
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        pos = 12
        while pos + 8 <= len(data):
            kind = data[pos:pos+4]; n = int.from_bytes(data[pos+4:pos+8], "little")
            payload = data[pos+8:pos+8+n]
            if pos + n + 8 > len(data): raise ValueError("invalid WebP chunk")
            if kind == b"EXIF" and tiff_has_gps(payload): return True
            if kind == b"XMP " and GPS_XMP.search(payload): return True
            pos += n + 8 + n%2
        return False
    if data[:2] in (b"II",b"MM"):
        return tiff_has_gps(data)
    raise ValueError("unsupported image format")

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--build", action="store_true")
    args=parser.parse_args()
    # Confirm a minimal TIFF test fixture cannot regress the GPS check.
    def fixture(tag):
        return b"II"+struct.pack("<H I H H H I I I",42,8,1,tag,4,1,0,0)
    assert tiff_has_gps(fixture(34853))
    assert not tiff_has_gps(fixture(274))
    files=Path("dist").rglob("*") if args.build else (
        Path(p) for p in subprocess.check_output(["git","ls-files","-z"]).decode().split("\x00") if p)
    tested=0; flagged=[]
    for p in files:
        if not p.is_file() or p.suffix.lower() not in (".jpg",".jpeg",".png",".webp",".tif",".tiff"):
            continue
        tested+=1
        try:
            if image_gps(p.read_bytes()):flagged.append((str(p),"GPS metadata"))
        except Exception as e:
            flagged.append((str(p),"metadata parser error: "+type(e).__name__))
    for path,message in flagged: print(message+": "+path)
    print(f"Image metadata audit: {tested} files, {len(flagged)} findings")
    if flagged: sys.exit(1)

if __name__=="__main__":
    main()
