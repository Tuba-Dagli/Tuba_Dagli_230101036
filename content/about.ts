// Hakkımızda: Vans'ın yıl yıl hikâyesi (data/hakkimizda.js veri dosyasından aktarılır).
import type { AboutData } from '~/types'
import raw from './about.json'

// JSON dosyasının biçimi aktarma betiğinde üretilir; tipi burada bildirilir
export const ABOUT = raw as unknown as AboutData

/** Görseller public/images/hakkimizda/ içindedir */
export const aboutImg = (file: string): string => `/images/hakkimizda/${file}`
