const LABELS = {
  en: {
    search: 'Search staff',
    searchHint: 'Name, designation or phone number',
    department: 'Department or unit',
    allDepartments: 'All departments and units',
    name: 'Name',
    designation: 'Designation',
    contact: 'Contact number',
    results: 'Staff entries shown',
    noResultsTitle: 'No staff match your search',
    noResultsText: 'Check the spelling, or clear the filters to see everyone.',
    clear: 'Clear filters',
    clearSearch: 'Clear search',
    noPhone: 'Not available',
    other: 'Other',
  },
  si: {
    search: 'කාර්ය මණ්ඩලය සොයන්න',
    searchHint: 'නම, තනතුර හෝ දුරකථන අංකය',
    department: 'දෙපාර්තමේන්තුව හෝ ඒකකය',
    allDepartments: 'සියලුම දෙපාර්තමේන්තු සහ ඒකක',
    name: 'නම',
    designation: 'තනතුර',
    contact: 'දුරකථන අංකය',
    results: 'පෙන්වන සාමාජික ගණන',
    noResultsTitle: 'ඔබේ සෙවීමට ගැළපෙන අය නොමැත',
    noResultsText: 'අක්ෂර වින්‍යාසය පරීක්ෂා කරන්න, නැතහොත් සියල්ල බැලීමට පෙරහන් ඉවත් කරන්න.',
    clear: 'පෙරහන් ඉවත් කරන්න',
    clearSearch: 'සෙවුම මකන්න',
    noPhone: 'ලබා ගත නොහැක',
    other: 'වෙනත්',
  },
  ta: {
    search: 'பணியாளர்களைத் தேடுங்கள்',
    searchHint: 'பெயர், பதவி அல்லது தொலைபேசி எண்',
    department: 'திணைக்களம் அல்லது பிரிவு',
    allDepartments: 'அனைத்து திணைக்களங்களும் பிரிவுகளும்',
    name: 'பெயர்',
    designation: 'பதவி',
    contact: 'தொலைபேசி எண்',
    results: 'காட்டப்படும் பணியாளர்கள்',
    noResultsTitle: 'உங்கள் தேடலுக்குப் பொருந்தும் பணியாளர்கள் இல்லை',
    noResultsText: 'எழுத்துப்பிழையைச் சரிபார்க்கவும் அல்லது அனைவரையும் காண வடிகட்டிகளை அழிக்கவும்.',
    clear: 'வடிகட்டிகளை அழிக்கவும்',
    clearSearch: 'தேடலை அழிக்கவும்',
    noPhone: 'கிடைக்கவில்லை',
    other: 'மற்றவை',
  },
};

export type StaffDirectoryLabels = (typeof LABELS)['en'];

export function getStaffDirectoryLabels(locale: string): StaffDirectoryLabels {
  return LABELS[locale as keyof typeof LABELS] ?? LABELS.en;
}
