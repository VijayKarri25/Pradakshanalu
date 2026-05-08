
export function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (lat2 - lat1) * r, dLon = (lon2 - lon1) * r;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}


export function pathDistance(points) {
  if (points.length < 2) return 0;
  let d = 0;
  for (let i = 1; i < points.length; i++) d += haversine(points[i - 1][0], points[i - 1][1], points[i][0], points[i][1]);
  return Math.round(d);
}