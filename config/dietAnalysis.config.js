/**
 * Diet Analysis Configuration
 *
 * Centraliza toda la información sobre alimentos para análisis de dieta
 * - Clasificación de alimentos (FORBIDDEN, CAUTION, RECOMMENDED)
 * - Datos nutricionales por alimento
 * - Factores de conversión carbohidratos → glucosa
 * - Umbrales de alerta
 */

export const DIET_ANALYSIS_CONFIG = {
  // ========== [1] CLASIFICACIÓN DE ALIMENTOS ==========
  FOODS_CLASSIFICATION: {
    FORBIDDEN: [
      { name: 'pizza', reason: 'Alto en carbohidratos refinados', alternatives: ['pizza integral'] },
      { name: 'azúcar', reason: 'Azúcar pura, impacto directo en glucosa', alternatives: ['edulcorante artificial'] },
      { name: 'pan blanco', reason: 'Carbohidratos refinados', alternatives: ['pan integral', 'pan de centeno'] },
      { name: 'arroz blanco', reason: 'Carbohidratos refinados', alternatives: ['arroz integral', 'arroz salvaje'] },
      { name: 'pasta blanca', reason: 'Carbohidratos refinados', alternatives: ['pasta integral'] },
      {
        name: 'galletas',
        reason: 'Azúcar y carbohidratos refinados',
        alternatives: ['galletas integrales sin azúcar'],
      },
      { name: 'dulces', reason: 'Alto contenido de azúcar', alternatives: ['frutas'] },
      { name: 'refrescos', reason: 'Alto en azúcar simple', alternatives: ['agua', 'té sin azúcar'] },
      { name: 'helado', reason: 'Alto en azúcar y grasas', alternatives: ['yogur sin azúcar'] },
      { name: 'postres', reason: 'Alto en azúcar y carbohidratos', alternatives: ['frutas bajas en azúcar'] },
      { name: 'donas', reason: 'Carbohidratos refinados y azúcar', alternatives: ['pan integral'] },
      { name: 'pasteles', reason: 'Alto en azúcar y carbohidratos', alternatives: ['frutas'] },
      { name: 'pastel', reason: 'Alto en azúcar y carbohidratos', alternatives: ['frutas'] },
    ],

    CAUTION: [
      { name: 'jugo', reason: 'Alto en azúcar simple', alternatives: ['fruta entera', 'agua'] },
      { name: 'jugo de naranja', reason: 'Alto en azúcar simple', alternatives: ['naranja entera'] },
      { name: 'jugo de manzana', reason: 'Alto en azúcar simple', alternatives: ['manzana entera'] },
      { name: 'mantequilla', reason: 'Grasas saturadas', alternatives: ['aceite de oliva'] },
      { name: 'queso', reason: 'Grasas saturadas (en exceso)', alternatives: ['queso bajo en grasa'] },
      { name: 'leche entera', reason: 'Grasas saturadas', alternatives: ['leche desnatada', 'leche de almendra'] },
      { name: 'yogur azucarado', reason: 'Alto en azúcar agregado', alternatives: ['yogur natural sin azúcar'] },
      { name: 'miel', reason: 'Alto en azúcar natural', alternatives: ['edulcorante artificial'] },
      { name: 'frutas secas', reason: 'Azúcar concentrado', alternatives: ['frutas frescas'] },
      { name: 'frutos secos', reason: 'Altas en grasas (moderar cantidad)', alternatives: ['pequeñas porciones'] },
      { name: 'cerveza', reason: 'Carbohidratos fermentados', alternatives: ['vino tinto (moderar)'] },
      { name: 'vino blanco', reason: 'Azúcar residual', alternatives: ['vino tinto seco'] },
    ],

    RECOMMENDED: [
      { name: 'brócoli', reason: 'Bajo en carbohidratos, rico en fibra y nutrientes' },
      { name: 'espinaca', reason: 'Bajo en carbohidratos, rico en hierro' },
      { name: 'lechuga', reason: 'Muy bajo en carbohidratos' },
      { name: 'coliflor', reason: 'Bajo en carbohidratos, versátil' },
      { name: 'pollo', reason: 'Proteína de calidad, sin carbohidratos' },
      { name: 'pavo', reason: 'Proteína magra, sin carbohidratos' },
      { name: 'pescado', reason: 'Proteína y ácidos grasos omega-3' },
      { name: 'salmón', reason: 'Proteína y ácidos grasos omega-3' },
      { name: 'huevos', reason: 'Proteína completa, bajo en carbohidratos' },
      { name: 'tomate', reason: 'Bajo en carbohidratos, rico en licopeno' },
      { name: 'pepino', reason: 'Muy bajo en carbohidratos' },
      { name: 'champiñones', reason: 'Bajo en carbohidratos' },
      { name: 'almendras', reason: 'Proteína y grasas saludables' },
      { name: 'nueces', reason: 'Grasas saludables' },
      { name: 'aguacate', reason: 'Grasas saludables, bajo en carbohidratos' },
      { name: 'aceite de oliva', reason: 'Grasas monoinsaturadas saludables' },
      { name: 'café', reason: 'Sin carbohidratos (sin azúcar)' },
      { name: 'té', reason: 'Sin carbohidratos (sin azúcar)' },
      { name: 'agua', reason: 'Esencial para hidratación' },
      { name: 'manzana', reason: 'Fibra, bajo índice glucémico' },
      { name: 'pera', reason: 'Fibra, bajo índice glucémico' },
      { name: 'fresas', reason: 'Bajo en azúcar, rico en fibra' },
      { name: 'arándanos', reason: 'Antioxidantes, bajo en azúcar' },
    ],
  },

  // ========== [2] DATOS NUTRICIONALES POR ALIMENTO ==========
  // Valores por porción estándar (en gramos)
  NUTRITION_DATA: {
    // FORBIDDEN
    pizza: { carbs: 45, sugar: 3, protein: 12, fat: 15, portion: '1 porción (100g)' },
    azúcar: { carbs: 50, sugar: 50, protein: 0, fat: 0, portion: '1 cucharada (12g)' },
    'pan blanco': { carbs: 35, sugar: 2, protein: 8, fat: 2, portion: '1 rebanada (30g)' },
    'arroz blanco': { carbs: 45, sugar: 0, protein: 4, fat: 0, portion: '1 taza cocida (150g)' },
    'pasta blanca': { carbs: 40, sugar: 1, protein: 7, fat: 1, portion: '1 taza cocida (140g)' },
    galletas: { carbs: 30, sugar: 8, protein: 3, fat: 8, portion: '4 galletas (40g)' },
    dulces: { carbs: 40, sugar: 35, protein: 0, fat: 5, portion: '1 porción (30g)' },
    refrescos: { carbs: 39, sugar: 39, protein: 0, fat: 0, portion: '1 lata (355ml)' },
    helado: { carbs: 25, sugar: 20, protein: 3, fat: 10, portion: '1 taza (100g)' },
    postres: { carbs: 50, sugar: 40, protein: 2, fat: 10, portion: '1 porción (100g)' },
    donas: { carbs: 35, sugar: 15, protein: 3, fat: 12, portion: '1 dona (50g)' },
    pasteles: { carbs: 50, sugar: 35, protein: 3, fat: 15, portion: '1 porción (100g)' },

    // CAUTION
    jugo: { carbs: 25, sugar: 20, protein: 1, fat: 0, portion: '1 vaso (200ml)' },
    'jugo de naranja': { carbs: 25, sugar: 20, protein: 2, fat: 0, portion: '1 vaso (200ml)' },
    'jugo de manzana': { carbs: 28, sugar: 24, protein: 0, fat: 0, portion: '1 vaso (200ml)' },
    mantequilla: { carbs: 0, sugar: 0, protein: 1, fat: 82, portion: '1 cucharada (14g)' },
    queso: { carbs: 1, sugar: 0, protein: 7, fat: 9, portion: '1 onza (28g)' },
    'leche entera': { carbs: 12, sugar: 12, protein: 8, fat: 8, portion: '1 taza (240ml)' },
    'yogur azucarado': { carbs: 20, sugar: 15, protein: 5, fat: 3, portion: '1 taza (170g)' },
    miel: { carbs: 17, sugar: 16, protein: 0, fat: 0, portion: '1 cucharada (21g)' },
    'frutas secas': { carbs: 60, sugar: 45, protein: 3, fat: 1, portion: '1 taza (150g)' },
    'frutos secos': { carbs: 20, sugar: 4, protein: 6, fat: 14, portion: '1 onza (28g)' },
    cerveza: { carbs: 13, sugar: 0, protein: 1, fat: 0, portion: '1 lata (355ml)' },
    'vino blanco': { carbs: 4, sugar: 1, protein: 0, fat: 0, portion: '1 copa (150ml)' },

    // RECOMMENDED
    brócoli: { carbs: 5, sugar: 1, protein: 3, fat: 0, portion: '1 taza (91g)' },
    espinaca: { carbs: 1, sugar: 0, protein: 1, fat: 0, portion: '1 taza cruda (30g)' },
    lechuga: { carbs: 2, sugar: 0, protein: 1, fat: 0, portion: '1 taza (47g)' },
    coliflor: { carbs: 5, sugar: 2, protein: 2, fat: 0, portion: '1 taza (100g)' },
    pollo: { carbs: 0, sugar: 0, protein: 26, fat: 5, portion: '100g cocido' },
    pavo: { carbs: 0, sugar: 0, protein: 25, fat: 3, portion: '100g cocido' },
    pescado: { carbs: 0, sugar: 0, protein: 20, fat: 5, portion: '100g cocido' },
    salmón: { carbs: 0, sugar: 0, protein: 20, fat: 13, portion: '100g cocido' },
    huevos: { carbs: 1, sugar: 0, protein: 6, fat: 5, portion: '1 huevo' },
    tomate: { carbs: 4, sugar: 2, protein: 1, fat: 0, portion: '1 tomate medio (123g)' },
    pepino: { carbs: 3, sugar: 1, protein: 1, fat: 0, portion: '1 pepino (300g)' },
    champiñones: { carbs: 3, sugar: 0, protein: 3, fat: 0, portion: '1 taza (70g)' },
    almendras: { carbs: 6, sugar: 1, protein: 6, fat: 14, portion: '1 onza (28g)' },
    nueces: { carbs: 4, sugar: 1, protein: 4, fat: 19, portion: '1 onza (28g)' },
    aguacate: { carbs: 8, sugar: 0, protein: 3, fat: 21, portion: '1/2 aguacate (75g)' },
    'aceite de oliva': { carbs: 0, sugar: 0, protein: 0, fat: 14, portion: '1 cucharada (14ml)' },
    café: { carbs: 0, sugar: 0, protein: 0, fat: 0, portion: '1 taza (240ml)' },
    té: { carbs: 0, sugar: 0, protein: 0, fat: 0, portion: '1 taza (240ml)' },
    agua: { carbs: 0, sugar: 0, protein: 0, fat: 0, portion: '1 vaso (240ml)' },
    manzana: { carbs: 25, sugar: 19, protein: 0, fat: 0, portion: '1 manzana media (182g)' },
    pera: { carbs: 27, sugar: 17, protein: 1, fat: 0, portion: '1 pera media (178g)' },
    fresas: { carbs: 11, sugar: 7, protein: 1, fat: 0, portion: '1 taza (152g)' },
    arándanos: { carbs: 21, sugar: 15, protein: 1, fat: 0, portion: '1 taza (148g)' },
  },

  // ========== [3] FACTORES DE CONVERSIÓN CARBOHIDRATOS → GLUCOSA ==========
  GLUCOSE_CONVERSION_FACTORS: {
    SIMPLE_CARBS: 1.5, // Pizza, azúcar, pan blanco, refrescos
    COMPLEX_CARBS: 1.2, // Arroz, pasta, frutas
    HIGH_FIBER: 0.5, // Brócoli, espinaca, verduras
  },

  // ========== [4] UMBRALES DE ALERTA ==========
  THRESHOLDS: {
    GLUCOSE_ALERT: 50, // Si impacto > 50 mg/dL → alerta
    FREQUENCY_ALERT: 3, // Si frequency >= 3 → patrón detectado
    FORBIDDEN_THRESHOLD: 2, // Si come alimento prohibido 2+ veces → alerta
  },
};
