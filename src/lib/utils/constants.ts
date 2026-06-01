export const PRACTICE_AREAS = [
  "family",
  "corporate",
  "immigration",
  "property",
  "criminal",
  "tax",
  "labor",
  "civil",
  "administrative",
  "intellectual-property",
  "banking",
  "insurance",
] as const;

export const PRACTICE_AREA_LABELS: Record<string, Record<string, string>> = {
  family: { az: "Ailə hüququ", ru: "Семейное право", en: "Family Law", tr: "Aile Hukuku" },
  corporate: { az: "Korporativ hüquq", ru: "Корпоративное право", en: "Corporate Law", tr: "Şirketler Hukuku" },
  immigration: { az: "Miqrasiya hüququ", ru: "Миграционное право", en: "Immigration Law", tr: "Göç Hukuku" },
  property: { az: "Əmlak hüququ", ru: "Имущественное право", en: "Property Law", tr: "Mülkiyet Hukuku" },
  criminal: { az: "Cinayət hüququ", ru: "Уголовное право", en: "Criminal Law", tr: "Ceza Hukuku" },
  tax: { az: "Vergi hüququ", ru: "Налоговое право", en: "Tax Law", tr: "Vergi Hukuku" },
  labor: { az: "Əmək hüququ", ru: "Трудовое право", en: "Labor Law", tr: "İş Hukuku" },
  civil: { az: "Mülki hüquq", ru: "Гражданское право", en: "Civil Law", tr: "Medeni Hukuk" },
  administrative: { az: "İnzibati hüquq", ru: "Административное право", en: "Administrative Law", tr: "İdare Hukuku" },
  "intellectual-property": { az: "Əqli mülkiyyət", ru: "Интеллектуальная собственность", en: "Intellectual Property", tr: "Fikri Mülkiyet" },
  banking: { az: "Bank hüququ", ru: "Банковское право", en: "Banking Law", tr: "Bankacılık Hukuku" },
  insurance: { az: "Sığorta hüququ", ru: "Страховое право", en: "Insurance Law", tr: "Sigorta Hukuku" },
};

export const LANGUAGES_OPTIONS = [
  { value: "az", label: "Azərbaycan" },
  { value: "ru", label: "Русский" },
  { value: "en", label: "English" },
  { value: "tr", label: "Türkçe" },
] as const;

export const MEETING_TYPE_LABELS: Record<string, Record<string, string>> = {
  ONLINE: { az: "Onlayn", ru: "Онлайн", en: "Online", tr: "Çevrimiçi" },
  IN_PERSON: { az: "Yüzyüzə", ru: "Очно", en: "In Person", tr: "Yüz yüze" },
  BOTH: { az: "Hər ikisi", ru: "Оба", en: "Both", tr: "Her ikisi" },
};

export const BOOKING_STATUS_LABELS: Record<string, Record<string, string>> = {
  PENDING_PAYMENT: { az: "Ödəniş gözlənilir", ru: "Ожидание оплаты", en: "Pending Payment", tr: "Ödeme Bekleniyor" },
  CONFIRMED: { az: "Təsdiqlənib", ru: "Подтверждено", en: "Confirmed", tr: "Onaylandı" },
  COMPLETED: { az: "Tamamlanıb", ru: "Завершено", en: "Completed", tr: "Tamamlandı" },
  CANCELLED_BY_CLIENT: { az: "Müştəri ləğv edib", ru: "Отменено клиентом", en: "Cancelled by Client", tr: "Müvekkil İptal Etti" },
  CANCELLED_BY_LAWYER: { az: "Vəkil ləğv edib", ru: "Отменено юристом", en: "Cancelled by Lawyer", tr: "Avukat İptal Etti" },
  NO_SHOW: { az: "Gəlməyib", ru: "Не явился", en: "No Show", tr: "Gelmedi" },
  REJECTED: { az: "Rədd edilib", ru: "Отклонено", en: "Rejected", tr: "Reddedildi" },
};

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
export const API_PREFIX = "/api/v1";
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "http://localhost:3000";
