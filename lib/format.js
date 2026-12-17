const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatEventDate(isoDate) {
  return dateFormatter.format(new Date(isoDate));
}

export function formatPrice(price) {
  return price > 0 ? currencyFormatter.format(price) : "Gratuito";
}

export function seatsLeft(event) {
  return Math.max(event.capacity - event.registeredCount, 0);
}

export function isSoldOut(event) {
  return event.registeredCount >= event.capacity;
}

export function occupancyPercent(event) {
  if (!event.capacity) return 0;
  return Math.min(100, Math.round((event.registeredCount / event.capacity) * 100));
}
