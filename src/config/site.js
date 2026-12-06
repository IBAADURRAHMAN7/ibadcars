const env = import.meta.env;

export const site = {
  name: env.VITE_SITE_NAME || 'IbadCars',
  phone: env.VITE_CONTACT_PHONE || '+92 300 0000000',
  whatsapp: (env.VITE_WHATSAPP || '923000000000').replace(/\D/g, ''),
  address: env.VITE_ADDRESS || 'Lahore, Pakistan',
  currency: env.VITE_DEFAULT_CURRENCY || 'PKR',
  carModelUrl: env.VITE_CAR_MODEL_URL || '',
};
