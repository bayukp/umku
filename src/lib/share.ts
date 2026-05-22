export async function shareInvoice(
  pdfBlob: Blob,
  invoiceNumber: string,
  customerName: string
): Promise<{ success: boolean; method: string }> {
  const fileName = `Invoice_${invoiceNumber}_${customerName.replace(/\s+/g, "_")}.pdf`;
  const file = new File([pdfBlob], fileName, { type: "application/pdf" });

  // Try Web Share API first (mobile devices)
  if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        title: `Invoice ${invoiceNumber}`,
        text: `Invoice untuk ${customerName}`,
        files: [file],
      });
      return { success: true, method: "share" };
    } catch (error) {
      // User cancelled or share failed
      console.log("Share failed, falling back to download:", error);
    }
  }

  // Fallback: download
  try {
    const url = URL.createObjectURL(pdfBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return { success: true, method: "download" };
  } catch (error) {
    console.error("Download failed:", error);
    return { success: false, method: "none" };
  }
}
