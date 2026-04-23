export interface CurrencyInfo {
  code: string;
  symbol: string;
  name: string;
  country: string;
  salaryRanges: {
    junior: string;
    mid: string;
    senior: string;
    executive: string;
  };
}

export const CURRENCIES: Record<string, CurrencyInfo> = {
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    country: 'United States',
    salaryRanges: {
      junior: '$40,000 - $70,000',
      mid: '$70,000 - $120,000',
      senior: '$120,000 - $200,000',
      executive: '$200,000 - $500,000+'
    }
  },
  NGN: {
    code: 'NGN',
    symbol: '₦',
    name: 'Nigerian Naira',
    country: 'Nigeria',
    salaryRanges: {
      junior: '₦2,400,000 - ₦4,800,000',
      mid: '₦4,800,000 - ₦9,600,000',
      senior: '₦9,600,000 - ₦18,000,000',
      executive: '₦18,000,000 - ₦40,000,000+'
    }
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    country: 'European Union',
    salaryRanges: {
      junior: '€35,000 - €55,000',
      mid: '€55,000 - €85,000',
      senior: '€85,000 - €140,000',
      executive: '€140,000 - €300,000+'
    }
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    name: 'British Pound',
    country: 'United Kingdom',
    salaryRanges: {
      junior: '£28,000 - £45,000',
      mid: '£45,000 - £75,000',
      senior: '£75,000 - £120,000',
      executive: '£120,000 - £250,000+'
    }
  },
  CNY: {
    code: 'CNY',
    symbol: '¥',
    name: 'Chinese Yuan',
    country: 'China',
    salaryRanges: {
      junior: '¥180,000 - ¥350,000',
      mid: '¥350,000 - ¥600,000',
      senior: '¥600,000 - ¥1,200,000',
      executive: '¥1,200,000 - ¥3,000,000+'
    }
  },
  INR: {
    code: 'INR',
    symbol: '₹',
    name: 'Indian Rupee',
    country: 'India',
    salaryRanges: {
      junior: '₹400,000 - ₹800,000',
      mid: '₹800,000 - ₹1,500,000',
      senior: '₹1,500,000 - ₹3,000,000',
      executive: '₹3,000,000 - ₹8,000,000+'
    }
  },
  CAD: {
    code: 'CAD',
    symbol: 'C$',
    name: 'Canadian Dollar',
    country: 'Canada',
    salaryRanges: {
      junior: 'C$45,000 - C$70,000',
      mid: 'C$70,000 - C$110,000',
      senior: 'C$110,000 - C$180,000',
      executive: 'C$180,000 - C$400,000+'
    }
  },
  AUD: {
    code: 'AUD',
    symbol: 'A$',
    name: 'Australian Dollar',
    country: 'Australia',
    salaryRanges: {
      junior: 'A$55,000 - A$85,000',
      mid: 'A$85,000 - A$130,000',
      senior: 'A$130,000 - A$200,000',
      executive: 'A$200,000 - A$450,000+'
    }
  },
  JPY: {
    code: 'JPY',
    symbol: '¥',
    name: 'Japanese Yen',
    country: 'Japan',
    salaryRanges: {
      junior: '¥4,000,000 - ¥6,500,000',
      mid: '¥6,500,000 - ¥10,000,000',
      senior: '¥10,000,000 - ¥16,000,000',
      executive: '¥16,000,000 - ¥35,000,000+'
    }
  },
  CHF: {
    code: 'CHF',
    symbol: 'CHF',
    name: 'Swiss Franc',
    country: 'Switzerland',
    salaryRanges: {
      junior: 'CHF 65,000 - CHF 90,000',
      mid: 'CHF 90,000 - CHF 130,000',
      senior: 'CHF 130,000 - CHF 200,000',
      executive: 'CHF 200,000 - CHF 400,000+'
    }
  },
  SEK: {
    code: 'SEK',
    symbol: 'kr',
    name: 'Swedish Krona',
    country: 'Sweden',
    salaryRanges: {
      junior: '400,000 - 550,000 kr',
      mid: '550,000 - 750,000 kr',
      senior: '750,000 - 1,200,000 kr',
      executive: '1,200,000 - 2,500,000+ kr'
    }
  },
  DKK: {
    code: 'DKK',
    symbol: 'kr',
    name: 'Danish Krone',
    country: 'Denmark',
    salaryRanges: {
      junior: '350,000 - 500,000 kr',
      mid: '500,000 - 700,000 kr',
      senior: '700,000 - 1,100,000 kr',
      executive: '1,100,000 - 2,200,000+ kr'
    }
  },
  NOK: {
    code: 'NOK',
    symbol: 'kr',
    name: 'Norwegian Krone',
    country: 'Norway',
    salaryRanges: {
      junior: '450,000 - 650,000 kr',
      mid: '650,000 - 900,000 kr',
      senior: '900,000 - 1,400,000 kr',
      executive: '1,400,000 - 2,800,000+ kr'
    }
  },
  BRL: {
    code: 'BRL',
    symbol: 'R$',
    name: 'Brazilian Real',
    country: 'Brazil',
    salaryRanges: {
      junior: 'R$ 45,000 - R$ 80,000',
      mid: 'R$ 80,000 - R$ 140,000',
      senior: 'R$ 140,000 - R$ 250,000',
      executive: 'R$ 250,000 - R$ 600,000+'
    }
  },
  MXN: {
    code: 'MXN',
    symbol: '$',
    name: 'Mexican Peso',
    country: 'Mexico',
    salaryRanges: {
      junior: '$350,000 - $600,000',
      mid: '$600,000 - $1,000,000',
      senior: '$1,000,000 - $1,800,000',
      executive: '$1,800,000 - $4,000,000+'
    }
  },
  ZAR: {
    code: 'ZAR',
    symbol: 'R',
    name: 'South African Rand',
    country: 'South Africa',
    salaryRanges: {
      junior: 'R 250,000 - R 450,000',
      mid: 'R 450,000 - R 750,000',
      senior: 'R 750,000 - R 1,300,000',
      executive: 'R 1,300,000 - R 3,000,000+'
    }
  },
  SGD: {
    code: 'SGD',
    symbol: 'S$',
    name: 'Singapore Dollar',
    country: 'Singapore',
    salaryRanges: {
      junior: 'S$ 45,000 - S$ 70,000',
      mid: 'S$ 70,000 - S$ 110,000',
      senior: 'S$ 110,000 - S$ 180,000',
      executive: 'S$ 180,000 - S$ 400,000+'
    }
  }
};

export const getSalaryRangesForCurrency = (currency: string, seniority?: string) => {
  const currencyInfo = CURRENCIES[currency];
  if (!currencyInfo) return CURRENCIES.USD.salaryRanges;
  
  if (seniority) {
    const level = seniority.toLowerCase();
    if (level.includes('junior') || level.includes('entry')) return [currencyInfo.salaryRanges.junior];
    if (level.includes('mid') || level.includes('intermediate')) return [currencyInfo.salaryRanges.mid];
    if (level.includes('senior') || level.includes('lead')) return [currencyInfo.salaryRanges.senior];
    if (level.includes('executive') || level.includes('director') || level.includes('vp') || level.includes('c-level')) return [currencyInfo.salaryRanges.executive];
  }
  
  return Object.values(currencyInfo.salaryRanges);
};

export const detectCurrencyFromLocation = (location: string): string => {
  const locationLower = location.toLowerCase();
  
  if (locationLower.includes('nigeria') || locationLower.includes('lagos') || locationLower.includes('abuja')) return 'NGN';
  if (locationLower.includes('china') || locationLower.includes('beijing') || locationLower.includes('shanghai')) return 'CNY';
  if (locationLower.includes('india') || locationLower.includes('mumbai') || locationLower.includes('bangalore') || locationLower.includes('delhi')) return 'INR';
  if (locationLower.includes('uk') || locationLower.includes('london') || locationLower.includes('britain')) return 'GBP';
  if (locationLower.includes('canada') || locationLower.includes('toronto') || locationLower.includes('vancouver')) return 'CAD';
  if (locationLower.includes('australia') || locationLower.includes('sydney') || locationLower.includes('melbourne')) return 'AUD';
  if (locationLower.includes('japan') || locationLower.includes('tokyo') || locationLower.includes('osaka')) return 'JPY';
  if (locationLower.includes('switzerland') || locationLower.includes('zurich') || locationLower.includes('geneva')) return 'CHF';
  if (locationLower.includes('sweden') || locationLower.includes('stockholm')) return 'SEK';
  if (locationLower.includes('denmark') || locationLower.includes('copenhagen')) return 'DKK';
  if (locationLower.includes('norway') || locationLower.includes('oslo')) return 'NOK';
  if (locationLower.includes('brazil') || locationLower.includes('sao paulo') || locationLower.includes('rio')) return 'BRL';
  if (locationLower.includes('mexico') || locationLower.includes('mexico city') || locationLower.includes('guadalajara')) return 'MXN';
  if (locationLower.includes('south africa') || locationLower.includes('cape town') || locationLower.includes('johannesburg')) return 'ZAR';
  if (locationLower.includes('singapore')) return 'SGD';
  if (locationLower.includes('europe') || locationLower.includes('germany') || locationLower.includes('france') || locationLower.includes('spain')) return 'EUR';
  
  return 'USD'; // Default
};