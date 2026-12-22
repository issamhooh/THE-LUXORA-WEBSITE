import type { Lang } from '../i18n'

export const WILAYAS: Array<{ code: number; ar: string; fr: string }> = [
  { code: 1, ar: 'أدرار', fr: 'Adrar' },
  { code: 2, ar: 'الشلف', fr: 'Chlef' },
  { code: 3, ar: 'الأغواط', fr: 'Laghouat' },
  { code: 4, ar: 'أم البواقي', fr: 'Oum El Bouaghi' },
  { code: 5, ar: 'باتنة', fr: 'Batna' },
  { code: 6, ar: 'بجاية', fr: 'Bejaia' },
  { code: 7, ar: 'بسكرة', fr: 'Biskra' },
  { code: 8, ar: 'بشار', fr: 'Bechar' },
  { code: 9, ar: 'البليدة', fr: 'Blida' },
  { code: 10, ar: 'البويرة', fr: 'Bouira' },
  { code: 11, ar: 'تمنراست', fr: 'Tamanrasset' },
  { code: 12, ar: 'تبسة', fr: 'Tebessa' },
  { code: 13, ar: 'تلمسان', fr: 'Tlemcen' },
  { code: 14, ar: 'تيارت', fr: 'Tiaret' },
  { code: 15, ar: 'تيزي وزو', fr: 'Tizi Ouzou' },
  { code: 16, ar: 'الجزائر', fr: 'Alger' },
  { code: 17, ar: 'الجلفة', fr: 'Djelfa' },
  { code: 18, ar: 'جيجل', fr: 'Jijel' },
  { code: 19, ar: 'سطيف', fr: 'Setif' },
  { code: 20, ar: 'سعيدة', fr: 'Saida' },
  { code: 21, ar: 'سكيكدة', fr: 'Skikda' },
  { code: 22, ar: 'سيدي بلعباس', fr: 'Sidi Bel Abbes' },
  { code: 23, ar: 'عنابة', fr: 'Annaba' },
  { code: 24, ar: 'قالمة', fr: 'Guelma' },
  { code: 25, ar: 'قسنطينة', fr: 'Constantine' },
  { code: 26, ar: 'المدية', fr: 'Medea' },
  { code: 27, ar: 'مستغانم', fr: 'Mostaganem' },
  { code: 28, ar: 'المسيلة', fr: "M'Sila" },
  { code: 29, ar: 'معسكر', fr: 'Mascara' },
  { code: 30, ar: 'ورقلة', fr: 'Ouargla' },
  { code: 31, ar: 'وهران', fr: 'Oran' },
  { code: 32, ar: 'البيض', fr: 'El Bayadh' },
  { code: 33, ar: 'إليزي', fr: 'Illizi' },
  { code: 34, ar: 'برج بوعريريج', fr: 'Bordj Bou Arreridj' },
  { code: 35, ar: 'بومرداس', fr: 'Boumerdes' },
  { code: 36, ar: 'الطارف', fr: 'El Tarf' },
  { code: 37, ar: 'تندوف', fr: 'Tindouf' },
  { code: 38, ar: 'تيسمسيلت', fr: 'Tissemsilt' },
  { code: 39, ar: 'الوادي', fr: 'El Oued' },
  { code: 40, ar: 'خنشلة', fr: 'Khenchela' },
  { code: 41, ar: 'سوق أهراس', fr: 'Souk Ahras' },
  { code: 42, ar: 'تيبازة', fr: 'Tipaza' },
  { code: 43, ar: 'ميلة', fr: 'Mila' },
  { code: 44, ar: 'عين الدفلى', fr: 'Ain Defla' },
  { code: 45, ar: 'النعامة', fr: 'Naama' },
  { code: 46, ar: 'عين تموشنت', fr: 'Ain Temouchent' },
  { code: 47, ar: 'غرداية', fr: 'Ghardaia' },
  { code: 48, ar: 'غليزان', fr: 'Relizane' },
  { code: 49, ar: 'تيميمون', fr: 'Timimoun' },
  { code: 50, ar: 'برج باجي مختار', fr: 'Bordj Badji Mokhtar' },
  { code: 51, ar: 'أولاد جلال', fr: 'Ouled Djellal' },
  { code: 52, ar: 'بني عباس', fr: 'Beni Abbes' },
  { code: 53, ar: 'عين صالح', fr: 'In Salah' },
  { code: 54, ar: 'عين قزام', fr: 'In Guezzam' },
  { code: 55, ar: 'تقرت', fr: 'Touggourt' },
  { code: 56, ar: 'جانت', fr: 'Djanet' },
  { code: 57, ar: 'المغير', fr: "El M'Ghair" },
  { code: 58, ar: 'المنيعة', fr: 'El Meniaa' },
  { code: 59, ar: 'آفلو', fr: 'Aflou' },
  { code: 60, ar: 'بريكة', fr: 'Barika' },
  { code: 61, ar: 'القنطرة', fr: 'El Kantara' },
  { code: 62, ar: 'بئر العاتر', fr: 'Bir El Ater' },
  { code: 63, ar: 'العريشة', fr: 'El Aricha' },
  { code: 64, ar: 'قصر الشلالة', fr: 'Ksar Chellala' },
  { code: 65, ar: 'عين وسارة', fr: 'Aïn Oussara' },
  { code: 66, ar: 'مسعد', fr: 'Messaad' },
  { code: 67, ar: 'قصر البخاري', fr: 'Ksar El Boukhari' },
  { code: 68, ar: 'بوسعادة', fr: 'Bou Saâda' },
  { code: 69, ar: 'الأبيض سيدي الشيخ', fr: 'El Abiodh Sidi Cheikh' }
]

export function findWilaya(code: number | string | null | undefined): { code: number; ar: string; fr: string } | undefined {
  const num = Number(code)
  if (!Number.isFinite(num)) return undefined
  return WILAYAS.find((w) => w.code === num)
}

export function wilayaLabel(code: number | string | null | undefined, lang: Lang): string {
  const found = findWilaya(code)
  if (!found) return ''
  return lang === 'ar' ? `${found.code} - ${found.ar}` : `${String(found.code).padStart(2, '0')} - ${found.fr}`
}
