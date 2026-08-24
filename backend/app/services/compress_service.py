import io
import os
from PIL import Image
import pymupdf as fitz

# Prevent Decompression Bomb attacks
Image.MAX_IMAGE_PIXELS = 50_000_000

def deep_compress_pdf(
    input_path: str,
    output_path: str,
    max_dimension: int = 1400,
    quality: int = 60
) -> str:
    """High-performance deep image recompression, stream downsampling, and object deflating."""
    doc = fitz.open(input_path)
    processed_xrefs = set()

    for page in doc:
        img_list = page.get_images(full=True)
        for img_info in img_list:
            xref = img_info[0]
            if xref in processed_xrefs:
                continue
            processed_xrefs.add(xref)

            try:
                base_img = doc.extract_image(xref)
                if not base_img:
                    continue
                img_bytes = base_img["image"]

                with Image.open(io.BytesIO(img_bytes)) as pil_img:
                    w, h = pil_img.size

                    # Downscale image if exceeds max dimension
                    if max(w, h) > max_dimension:
                        scale = max_dimension / max(w, h)
                        new_w, new_h = max(1, int(w * scale)), max(1, int(h * scale))
                        pil_img = pil_img.resize((new_w, new_h), Image.Resampling.LANCZOS)

                    # Normalize color mode to RGB
                    if pil_img.mode in ("RGBA", "P", "LA"):
                        rgb_img = Image.new("RGB", pil_img.size, (255, 255, 255))
                        if pil_img.mode == "RGBA":
                            rgb_img.paste(pil_img, mask=pil_img.split()[3])
                        else:
                            rgb_img.paste(pil_img.convert("RGB"))
                        pil_img = rgb_img
                    elif pil_img.mode != "RGB":
                        pil_img = pil_img.convert("RGB")

                    buf = io.BytesIO()
                    pil_img.save(buf, format="JPEG", quality=quality, optimize=True)
                    new_bytes = buf.getvalue()

                    # Only replace image if the re-encoded size is smaller
                    if len(new_bytes) < len(img_bytes):
                        page.replace_image(xref, stream=new_bytes)
            except Exception:
                continue

    doc.save(
        output_path,
        garbage=4,
        deflate=True,
        deflate_images=True,
        deflate_fonts=True,
        clean=True
    )
    doc.close()

    if not os.path.exists(output_path) or os.path.getsize(output_path) == 0:
        raise RuntimeError("Gagal mengompresi file PDF.")

    return output_path
