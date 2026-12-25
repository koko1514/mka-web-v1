import { isDemoMode } from "@/lib/demo";

const DemoBanner = () =>
  isDemoMode ? (
    <p
      role="status"
      className="pointer-events-none fixed bottom-4 left-1/2 z-[1000] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full bg-black px-4 py-2 text-center text-sm text-white"
    >
      Demo proyek mahasiswa, bukan website resmi perusahaan. Perubahan tidak disimpan.
    </p>
  ) : null;

export default DemoBanner;
