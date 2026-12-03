// Calcula a distância em metros entre duas coordenadas (Fórmula de Haversine)
export function calcularDistanciaMetros(lat1, lon1, lat2, lon2) {
  const raioTerra = 6371000;
  const paraRad = (valor) => (valor * Math.PI) / 180;
  const dLat = paraRad(lat2 - lat1);
  const dLon = paraRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(paraRad(lat1)) *
      Math.cos(paraRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(raioTerra * c);
}

export function formatarDistancia(metros) {
  if (metros >= 1000) {
    return `${(metros / 1000).toFixed(2).replace('.', ',')} km`;
  }
  return `${metros} m`;
}

export function obterUrlsGoogleMaps(latitude, longitude) {
  return {
    pino: `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`,
    rotaAPe: `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=walking`,
    embed: `https://maps.google.com/maps?q=${latitude},${longitude}&z=17&output=embed`,
  };
}
