
export default async function ModifyImageFrameToTransparent(imageUrl: string): Promise<string> {
    const img = new Image();
    img.src = imageUrl;

    await img.decode();

    console.log("Modifying image frame to transparent:", imageUrl);

    /*await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Failed to load image"));
    });
*/
    console.log("Image loaded:", img.width, img.height);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) {
        throw new Error("Failed to get canvas context");
    }

    canvas.width = img.width;
    canvas.height = img.height;

    ctx.drawImage(img, 0, 0);

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    const w = img.width;
    const h = img.height;

    console.log("IMG DATA ", data);

    // force 1px transparent border
    for (let x = 0; x < w; x++) {
        data[(x * 4) + 3] = 0;                     // top
        data[((h - 1) * w + x) * 4 + 3] = 0;       // bottom
    }
    for (let y = 0; y < h; y++) {
        data[(y * w * 4) + 3] = 0;                 // left
        data[(y * w + (w - 1)) * 4 + 3] = 0;       // right
    }

    ctx.putImageData(imgData, 0, 0);

    const blob = await new Promise<Blob>((resolve) =>
        canvas.toBlob(b => resolve(b!), "image/png")
    );

    const cleanUrl = URL.createObjectURL(blob);
    return cleanUrl;
}