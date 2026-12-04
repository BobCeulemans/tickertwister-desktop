"""Prepare the original cover illustration at full resolution for the PDF editions."""
from io import BytesIO

from PIL import Image
from reportlab.lib.utils import ImageReader


def cover_artwork(path):
    jpg = BytesIO()
    with Image.open(path) as artwork:
        artwork.convert('RGB').save(jpg, format='JPEG', quality=90, subsampling=0, optimize=True)
    jpg.seek(0)
    return ImageReader(jpg)
