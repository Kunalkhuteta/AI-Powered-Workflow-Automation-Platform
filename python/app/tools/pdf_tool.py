"""
PDF Tool
Responsibility: Generate formatted PDFs from text (with automatic line/page wrapping)
and extract text from existing PDFs, returning direct download & preview URLs.
"""

import os
import textwrap
from typing import Any, Dict
from app.tools.base import BaseTool, ToolExecutionError
from app.core.context import ExecutionContext

try:
    from reportlab.pdfgen import canvas
    from reportlab.lib.pagesizes import letter
    import PyPDF2
    HAS_PDF_LIBS = True
except ImportError:
    HAS_PDF_LIBS = False


class PDFTool(BaseTool):
    """Tool for PDF operations: generate and extract_text."""

    def __init__(self):
        super().__init__()
        self.project_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        self.base_dir = os.path.join(self.project_root, "data", "storage")
        os.makedirs(self.base_dir, exist_ok=True)

    def execute(
        self,
        node_id: str,
        config: Dict[str, Any],
        inputs: Dict[str, Any],
        context: ExecutionContext,
    ) -> Any:
        if not HAS_PDF_LIBS:
            raise ToolExecutionError(
                self.tool_name,
                node_id,
                "PDF libraries not installed. Run: pip install reportlab PyPDF2",
            )

        action = config.get("action", "extract_text")
        filename = config.get("filename", "")

        if filename and isinstance(filename, str):
            filename = str(context.replace_placeholders(filename, inputs))

        if not filename:
            filename = f"report_{node_id}.pdf"
        if not filename.lower().endswith(".pdf"):
            filename += ".pdf"

        clean_name = os.path.basename(filename)
        filepath = os.path.join(self.base_dir, clean_name)

        if not os.path.abspath(filepath).startswith(os.path.abspath(self.base_dir)):
            raise ToolExecutionError(self.tool_name, node_id, "Invalid filename: Path traversal detected")

        try:
            if action == "generate":
                text = config.get("content", "")
                if isinstance(text, str):
                    text = str(context.replace_placeholders(text, inputs))

                if not text and "content" in inputs:
                    text = str(inputs["content"])

                c = canvas.Canvas(filepath, pagesize=letter)
                width, height = letter

                # Header accent banner
                c.setFillColorRGB(0.06, 0.09, 0.16)
                c.rect(0, height - 64, width, 64, fill=1, stroke=0)
                c.setFillColorRGB(0.06, 0.73, 0.51)
                c.rect(0, height - 67, width, 3, fill=1, stroke=0)

                c.setFillColorRGB(1, 1, 1)
                c.setFont("Helvetica-Bold", 14)
                raw_lines = str(text).split("\n")
                header_title = raw_lines[0][:65] if raw_lines else "Workflow Generated Report"
                c.drawString(42, height - 40, header_title)

                c.setFillColorRGB(0.12, 0.15, 0.2)
                c.setFont("Helvetica", 11)
                y = height - 96
                body_lines = raw_lines[1:] if len(raw_lines) > 1 else raw_lines

                for paragraph in body_lines:
                    wrapped = textwrap.wrap(paragraph, width=82) or [""]
                    for wline in wrapped:
                        if y < 52:
                            c.showPage()
                            c.setFont("Helvetica", 11)
                            c.setFillColorRGB(0.12, 0.15, 0.2)
                            y = height - 52
                        # Clean bullet symbol for standard Helvetica
                        safe_line = wline.replace("•", "-").replace("✓", "[OK]")
                        c.drawString(42, y, safe_line)
                        y -= 16

                c.save()
                size_bytes = os.path.getsize(filepath)

                return {
                    "type": "pdf_artifact",
                    "action": "generate",
                    "filename": clean_name,
                    "status": "success",
                    "size_bytes": size_bytes,
                    "content_preview": str(text)[:500],
                    "download_url": f"http://localhost:8000/api/files/download/{clean_name}",
                    "preview_url": f"http://localhost:8000/api/files/preview/{clean_name}",
                }

            elif action == "extract_text":
                if not os.path.exists(filepath):
                    raise ToolExecutionError(self.tool_name, node_id, f"File not found: {clean_name}")

                text_content = ""
                with open(filepath, "rb") as file:
                    reader = PyPDF2.PdfReader(file)
                    num_pages = len(reader.pages)
                    max_pages = int(config.get("max_pages", 0))
                    limit = min(max_pages, num_pages) if max_pages > 0 else num_pages

                    for i in range(limit):
                        page = reader.pages[i]
                        text_content += (page.extract_text() or "") + "\n\n"

                return {
                    "type": "pdf_extract",
                    "action": "extract_text",
                    "filename": clean_name,
                    "pages_extracted": limit,
                    "content": text_content.strip(),
                    "download_url": f"http://localhost:8000/api/files/download/{clean_name}",
                }

            else:
                raise ToolExecutionError(self.tool_name, node_id, f"Unsupported action: {action}")

        except Exception as e:
            if isinstance(e, ToolExecutionError):
                raise e
            raise ToolExecutionError(self.tool_name, node_id, f"PDF operation failed: {str(e)}")

    def validate_config(self, config: Dict[str, Any]) -> None:
        if "action" not in config:
            raise ValueError("PDF tool requires 'action' in config")
