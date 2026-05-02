export const formatPrice = (price) => {
  if (price === undefined || price === null || isNaN(price)) return 'N/A';

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(price));
};
