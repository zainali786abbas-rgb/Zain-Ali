import { ExternalLink, MapPin } from 'lucide-react';

interface OpenStreetMapEmbedProps {
  lat: number;
  lon: number;
  label: string;
  zoom?: number;
  heightClass?: string;
}

export function OpenStreetMapEmbed({
  lat,
  lon,
  label,
  zoom = 11,
  heightClass = 'h-72 sm:h-80',
}: OpenStreetMapEmbedProps) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return (
      <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-6 text-xs text-[#EF4444]">
        Valid map coordinates are unavailable for this location.
      </div>
    );
  }

  const safeLat = Math.max(-85, Math.min(85, lat));
  const safeLon = Math.max(-180, Math.min(180, lon));
  const safeZoom = Math.max(3, Math.min(16, Math.round(zoom)));
  const span = safeZoom >= 12 ? 0.08 : safeZoom >= 9 ? 0.28 : 1.5;

  const minLon = Math.max(-180, safeLon - span).toFixed(4);
  const minLat = Math.max(-85, safeLat - span * 0.7).toFixed(4);
  const maxLon = Math.min(180, safeLon + span).toFixed(4);
  const maxLat = Math.min(85, safeLat + span * 0.7).toFixed(4);

  const embedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${minLon}%2C${minLat}%2C${maxLon}%2C${maxLat}&layer=mapnik&marker=${safeLat.toFixed(4)}%2C${safeLon.toFixed(4)}`;
  const externalMapUrl = `https://www.openstreetmap.org/?mlat=${safeLat.toFixed(4)}&mlon=${safeLon.toFixed(4)}#map=${safeZoom}/${safeLat.toFixed(4)}/${safeLon.toFixed(4)}`;

  return (
    <div className="rounded-xl bg-zinc-950 border border-zinc-800 overflow-hidden">
      <div className="px-4 py-2.5 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#3B82F6]">
          <MapPin className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
          <span>{label} ({safeLat.toFixed(3)}, {safeLon.toFixed(3)})</span>
        </span>
        <a
          href={externalMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-[#22C55E] hover:text-[#3B82F6]"
        >
          <span>Open Full Interactive Map</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
      <iframe
        title={`Interactive OpenStreetMap for ${label}`}
        src={embedUrl}
        loading="lazy"
        className={`w-full ${heightClass} border-0 bg-zinc-900`}
      />
    </div>
  );
}
