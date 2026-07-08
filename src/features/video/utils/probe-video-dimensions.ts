export type VideoDimensions = {
  width: number;
  height: number;
};

/** Reads width/height from a local video file before upload (browser metadata). */
export const probeVideoDimensions = (file: File): Promise<VideoDimensions> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";

    const cleanup = () => {
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(url);
    };

    video.onloadedmetadata = () => {
      const width = video.videoWidth;
      const height = video.videoHeight;
      cleanup();

      if (!width || !height) {
        reject(new Error("ابعاد ویدیو قابل خواندن نیست."));
        return;
      }

      resolve({ width, height });
    };

    video.onerror = () => {
      cleanup();
      reject(new Error("خواندن اطلاعات ویدیو ناموفق بود."));
    };

    video.src = url;
  });
