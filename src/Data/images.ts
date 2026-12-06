// Semua gambar produk dikumpulkan di sini
export const IMAGES = {
  serum: require('../../assets/serum.png'),
  cream: require('../../assets/cream.png'),
  MicellarWater: require('../../assets/MicellarWater.png'),
  SerumVitC: require('../../assets/SerumVitC.png'),
  Sunscreen: require('../../assets/Sunscreen.png'),
  cleanser: require('../../assets/cleanser.png'),
};

export const IMAGE_BY_NAME: Record<string, any> = {
  'Niacinamide Serum': IMAGES.serum,
  'Barrier Cream': IMAGES.cream,
  'Micellar Water': IMAGES.MicellarWater,
  'Vitamin C Serum': IMAGES.SerumVitC,
  'Daily Sunscreen SPF 50': IMAGES.Sunscreen,
  'Gentle Foam Cleanser': IMAGES.cleanser,
};

export const getImage = (name: string) => IMAGE_BY_NAME[name] ?? null;