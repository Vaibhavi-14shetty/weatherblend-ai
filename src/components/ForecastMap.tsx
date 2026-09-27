import { useEffect, useRef } from 'react';
import type { City, Variable } from '@/lib/forecast-data';
import { scenarios, cities, variableInfo } from '@/lib/forecast-data';

type Props = { city: City; variable: Variable | 'Extreme Weather'; onSelect: (city: City) => void };
export default function ForecastMap({ city, variable, onSelect }: Props) {
  const element = useRef<HTMLDivElement>(null);
  const map = useRef<import('leaflet').Map | null>(null);
  useEffect(() => {
    let cancelled = false;
    let layer: import('leaflet').LayerGroup | undefined;
    async function setup() {
      const L = await import('leaflet');
      if (cancelled || !element.current) return;
      if (!map.current) {
        map.current = L.map(element.current, { zoomControl: false, scrollWheelZoom: false }).setView([21.5, 78.5], 5);
        L.control.zoom({ position: 'bottomright' }).addTo(map.current);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors', maxZoom: 18 }).addTo(map.current);
      }
      layer = L.layerGroup().addTo(map.current);
      const info = variable === 'Extreme Weather' ? variableInfo.Rainfall : variableInfo[variable];
      cities.forEach((name) => {
        const point = scenarios[name];
        const selected = name === city;
        const marker = L.circleMarker(point.coords, { radius: selected ? 16 : 10, color: selected ? '#ffffff' : '#ffffff', weight: selected ? 3 : 2, fillColor: variable === 'Extreme Weather' ? (point.alertLevel === 'high' ? '#be543f' : '#d39242') : selected ? '#136caa' : '#4b98c3', fillOpacity: .95 });
        marker.bindPopup(`<div class="map-popup"><strong>${name}</strong><span>Rainfall: ${point.final.rain} mm</span><span>Temperature: ${point.final.temp}°C</span><span>Wind: ${point.final.wind} km/h</span><span>Confidence: ${point.confidence}</span></div>`);
        marker.on('click', () => onSelect(name));
        marker.addTo(layer!);
        L.marker(point.coords, { icon: L.divIcon({ className: 'weather-map-label', html: `<span>${name}</span><b>${variable === 'Extreme Weather' ? point.alert.replace(' Risk', '') : `${point.final[info.key]}${info.unit}`}</b>`, iconSize: [84, 45], iconAnchor: [42, -16] }), interactive: false }).addTo(layer!);
      });
      map.current.setView(scenarios[city].coords, 7, { animate: true });
      setTimeout(() => map.current?.invalidateSize(), 100);
    }
    setup();
    return () => { cancelled = true; layer?.remove(); };
  }, [city, variable, onSelect]);
  useEffect(() => () => { map.current?.remove(); map.current = null; }, []);
  return <div ref={element} className="h-full w-full" aria-label="Interactive forecast map of India" />;
}
