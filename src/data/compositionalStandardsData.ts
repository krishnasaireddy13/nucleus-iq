import { CompositionalStandard } from '../types/formulation';

export const COMPOSITIONAL_STANDARDS: CompositionalStandard[] = [
  {
    id: 'std_rts_fruit_drink',
    fcsCode: '14.1.3',
    productTypeName: 'Ready-to-Serve (RTS) Fruit Beverage / Drink',
    regulationsReference: 'FSS (Food Products Standards and Food Additives) 2011, Regulation 2.3.10',
    parameters: [
      {
        name: 'Minimum Fruit Juice / Pulp Content',
        parameterKey: 'fruitPulpPercent',
        minRequirement: 10.0, // 10% min (5% for lime/lemon)
        unit: '% w/w',
        description: 'Statutory minimum fruit content in the final formulation. (Lime/Lemon min 5.0%).',
      },
      {
        name: 'Total Soluble Solids (TSS) Minimum',
        parameterKey: 'totalSolubleSolidsBrix',
        minRequirement: 10.0,
        unit: '°Brix',
        description: 'Minimum refractive soluble solids (°Brix) at 20°C.',
      },
      {
        name: 'Maximum Acidity (as Citric Acid anhydrous)',
        parameterKey: 'acidityPercent',
        maxRequirement: 3.5,
        unit: '% w/w',
        description: 'Maximum allowable titratable acidity.',
      },
    ],
  },
  {
    id: 'std_fruit_nectar',
    fcsCode: '14.1.3',
    productTypeName: 'Fruit Nectar',
    regulationsReference: 'FSS Regulations 2011, Regulation 2.3.10',
    parameters: [
      {
        name: 'Minimum Fruit Juice / Pulp Content',
        parameterKey: 'fruitPulpPercent',
        minRequirement: 20.0, // 20% general, 40% for orange/apple
        unit: '% w/w',
        description: 'Must contain not less than 20.0% fruit juice/pulp (40% for orange, apple, peach).',
      },
      {
        name: 'Total Soluble Solids (TSS)',
        parameterKey: 'totalSolubleSolidsBrix',
        minRequirement: 15.0,
        unit: '°Brix',
        description: 'Minimum TSS for nectars.',
      },
      {
        name: 'Maximum Acidity',
        parameterKey: 'acidityPercent',
        maxRequirement: 1.5,
        unit: '% w/w',
        description: 'Acidity expressed as anhydrous citric acid.',
      },
    ],
  },
  {
    id: 'std_ice_cream_medium_fat',
    fcsCode: '01.7',
    productTypeName: 'Medium Fat Ice Cream / Frozen Dessert',
    regulationsReference: 'FSS (Food Products Standards and Food Additives) Regulations 2011, Regulation 2.1.14',
    parameters: [
      {
        name: 'Milk Fat / Total Fat Minimum',
        parameterKey: 'milkFatPercent',
        minRequirement: 5.0,
        maxRequirement: 10.0,
        unit: '% w/w',
        description: 'Must contain between 5.0% and 10.0% milk fat.',
      },
      {
        name: 'Protein Content Minimum',
        parameterKey: 'proteinPercent',
        minRequirement: 2.5,
        unit: '% w/w',
        description: 'Minimum dairy protein.',
      },
      {
        name: 'Total Solids Minimum',
        parameterKey: 'totalSolidsPercent',
        minRequirement: 30.0,
        unit: '% w/w',
        description: 'Total dry matter solids.',
      },
    ],
  },
  {
    id: 'std_ice_cream_standard',
    fcsCode: '01.7',
    productTypeName: 'Standard Ice Cream (High Fat)',
    regulationsReference: 'FSS Regulations 2011, Regulation 2.1.14',
    parameters: [
      {
        name: 'Milk Fat Minimum',
        parameterKey: 'milkFatPercent',
        minRequirement: 10.0,
        unit: '% w/w',
        description: 'Not less than 10.0% milk fat for full standard ice cream.',
      },
      {
        name: 'Protein Content Minimum',
        parameterKey: 'proteinPercent',
        minRequirement: 3.5,
        unit: '% w/w',
        description: 'Minimum dairy protein content.',
      },
      {
        name: 'Total Solids Minimum',
        parameterKey: 'totalSolidsPercent',
        minRequirement: 36.0,
        unit: '% w/w',
        description: 'Minimum dry solids.',
      },
    ],
  },
  {
    id: 'std_dark_chocolate',
    fcsCode: '05.1',
    productTypeName: 'Dark Chocolate / Pure Chocolate',
    regulationsReference: 'FSS Regulations 2011, Regulation 2.7.4',
    parameters: [
      {
        name: 'Total Cocoa Solids Minimum',
        parameterKey: 'cocoaSolidsPercent',
        minRequirement: 35.0,
        unit: '% w/w',
        description: 'Not less than 35.0% total cocoa solids on dry matter basis.',
      },
      {
        name: 'Fat-Free Cocoa Solids Minimum',
        parameterKey: 'fatFreeCocoaSolidsPercent',
        minRequirement: 14.0,
        unit: '% w/w',
        description: 'Not less than 14.0% non-fat cocoa solids.',
      },
      {
        name: 'Cocoa Butter Minimum',
        parameterKey: 'cocoaButterPercent',
        minRequirement: 18.0,
        unit: '% w/w',
        description: 'Pure cocoa butter fat content.',
      },
    ],
  },
  {
    id: 'std_milk_chocolate',
    fcsCode: '05.1',
    productTypeName: 'Milk Chocolate',
    regulationsReference: 'FSS Regulations 2011, Regulation 2.7.4',
    parameters: [
      {
        name: 'Total Cocoa Solids Minimum',
        parameterKey: 'cocoaSolidsPercent',
        minRequirement: 25.0,
        unit: '% w/w',
        description: 'Not less than 25.0% total cocoa solids.',
      },
      {
        name: 'Total Milk Solids Minimum',
        parameterKey: 'milkSolidsPercent',
        minRequirement: 14.0,
        unit: '% w/w',
        description: 'Not less than 14.0% dairy solids.',
      },
      {
        name: 'Milk Fat Minimum',
        parameterKey: 'milkFatPercent',
        minRequirement: 2.5,
        unit: '% w/w',
        description: 'Not less than 2.5% pure dairy milk fat.',
      },
    ],
  },
  {
    id: 'std_fruit_jam',
    fcsCode: '04.1.2',
    productTypeName: 'Fruit Jam',
    regulationsReference: 'FSS Regulations 2011, Regulation 2.3.30',
    parameters: [
      {
        name: 'Fruit Content Minimum',
        parameterKey: 'fruitPulpPercent',
        minRequirement: 45.0, // 45% for general, 25% for raspberry/passionfruit
        unit: '% w/w',
        description: 'Not less than 45.0% prepared fruit content.',
      },
      {
        name: 'Total Soluble Solids (TSS) Minimum',
        parameterKey: 'totalSolubleSolidsBrix',
        minRequirement: 65.0,
        unit: '°Brix',
        description: 'Minimum 65° Brix in finished product.',
      },
    ],
  },
];
