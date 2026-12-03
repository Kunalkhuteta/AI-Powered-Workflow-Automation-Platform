"""
File Download & Preview API
Serves generated workflow artifacts (PDFs, CSVs, Excel sheets, Markdown/Text files, Images)
from python/data/storage with proper MIME types and security checks.
"""

import os
import mimetypes
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

router = APIRouter()

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
STORAGE_DIR = os.path.join(PROJECT_ROOT, "data", "storage")
os.makedirs(STORAGE_DIR, exist_ok=True)


def _resolve_safe_path(filename: str) -> str:
    clean_name = os.path.basename(filename)
    filepath = os.path.abspath(os.path.join(STORAGE_DIR, clean_name))
    if not filepath.startswith(os.path.abspath(STORAGE_DIR)):
        raise HTTPException(status_code=400, detail="Invalid filename")
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail=f"Artifact '{clean_name}' not found")
    return filepath


@router.get("/download/{filename}")
async def download_artifact(filename: str):
    """Download a generated workflow artifact as an attachment."""
    filepath = _resolve_safe_path(filename)
    clean_name = os.path.basename(filepath)
    media_type, _ = mimetypes.guess_type(clean_name)
    return FileResponse(
        path=filepath,
        media_type=media_type or "application/octet-stream",
        filename=clean_name,
        headers={"Content-Disposition": f'attachment; filename="{clean_name}"'},
    )


@router.get("/preview/{filename}")
async def preview_artifact(filename: str):
    """Preview a generated workflow artifact inline (e.g. PDF in browser tab)."""
    filepath = _resolve_safe_path(filename)
    clean_name = os.path.basename(filepath)
    media_type, _ = mimetypes.guess_type(clean_name)
    return FileResponse(
        path=filepath,
        media_type=media_type or "application/pdf",
        headers={"Content-Disposition": f'inline; filename="{clean_name}"'},
    )
