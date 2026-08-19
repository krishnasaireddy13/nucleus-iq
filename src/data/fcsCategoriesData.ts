/**
 * Official Indian Food Categorization System (IN-FCS) Master Taxonomy
 * Based on FSSAI Food Categorization System & Food Safety and Standards Regulations.
 */

export interface FCSCategoryItem {
  code: string;
  name: string;
  description: string;
  parentCode?: string;
  level: number;
  subcategoriesCount?: number;
  statutoryReference: string;
  isInfantExcluded?: boolean;
}

export const IN_FCS_CATEGORIES_REGISTRY: FCSCategoryItem[] = [
  // --- Category 01.0: Dairy ---
  { code: '01.0', name: 'Dairy Products and Analogues', description: 'Milk, fermented dairy, condensed milk, cream, milk powders, cheeses and dairy-based desserts.', level: 1, statutoryReference: 'FSS (Food Products Standards and Food Additives) 2011 - Section 2.1' },
  { code: '01.1', name: 'Fluid Milk and Liquid Milk Products', description: 'Pasteurised, sterilised, UHT, flavoured and reconstituted liquid milk.', parentCode: '01.0', level: 2, statutoryReference: 'Section 2.1.1' },
  { code: '01.1.2', name: 'Dairy-Based Drinks & Flavoured Milk', description: 'Flavoured milk, chocolate milk, buttermilk drinks, fermented milk beverages.', parentCode: '01.1', level: 3, statutoryReference: 'Section 2.1.2' },
  { code: '01.2', name: 'Fermented and Renneted Milk Products', description: 'Dahi, yoghurt, curd, shrikhand and cultured dairy products.', parentCode: '01.0', level: 2, statutoryReference: 'Section 2.1.3' },
  { code: '01.3', name: 'Condensed Milk and Analogues', description: 'Sweetened condensed milk, evaporated milk, dairy whiteners.', parentCode: '01.0', level: 2, statutoryReference: 'Section 2.1.4' },
  { code: '01.4', name: 'Cream and Analogues', description: 'Pasteurised cream, whipping cream, sour cream.', parentCode: '01.0', level: 2, statutoryReference: 'Section 2.1.5' },
  { code: '01.5', name: 'Milk Powder and Cream Powder', description: 'Whole milk powder, skimmed milk powder, dairy whitener powder.', parentCode: '01.0', level: 2, statutoryReference: 'Section 2.1.6' },
  { code: '01.6', name: 'Cheese and Cheese Analogues', description: 'Processed cheese, cheddar, mozzarella, paneer, chhana.', parentCode: '01.0', level: 2, statutoryReference: 'Section 2.1.7' },
  { code: '01.7', name: 'Dairy-Based Desserts', description: 'Ice cream, kulfi, frozen dairy desserts, pudding, custard.', parentCode: '01.0', level: 2, statutoryReference: 'Section 2.1.8' },
  { code: '01.8', name: 'Whey and Whey Products', description: 'Liquid whey, whey protein concentrate, whey powder.', parentCode: '01.0', level: 2, statutoryReference: 'Section 2.1.9' },

  // --- Category 02.0: Fats & Oils ---
  { code: '02.0', name: 'Fats and Oils, and Fat Emulsions', description: 'Vegetable oils, ghee, vanaspati, butter, margarine and blended edible oils.', level: 1, statutoryReference: 'FSS (Food Products Standards) 2011 - Section 2.2' },
  { code: '02.1', name: 'Fats and Oils (Anhydrous / Pure)', description: 'Mustard oil, sunflower oil, coconut oil, olive oil, ghee, butteroil.', parentCode: '02.0', level: 2, statutoryReference: 'Section 2.2.1' },
  { code: '02.2', name: 'Fat Emulsions (Water-in-Oil)', description: 'Table butter, white butter, margarine, fat spreads.', parentCode: '02.0', level: 2, statutoryReference: 'Section 2.2.2' },
  { code: '02.3', name: 'Fat Emulsions (Oil-in-Water)', description: 'Salad dressings, sandwich spreads, mayonnaise.', parentCode: '02.0', level: 2, statutoryReference: 'Section 2.2.3' },

  // --- Category 03.0: Edible Ices ---
  { code: '03.0', name: 'Edible Ices, Sherbets and Sorbets', description: 'Water ice, fruit ice, sorbet, ice lollies.', level: 1, statutoryReference: 'Section 2.1.8' },

  // --- Category 04.0: Fruits & Vegetables ---
  { code: '04.0', name: 'Fruits, Vegetables, Seaweeds, Nuts & Seeds', description: 'Fresh, dried, canned, frozen fruits, vegetables, jams, jellies, marmalades, purees.', level: 1, statutoryReference: 'Section 2.3' },
  { code: '04.1', name: 'Fruit Products', description: 'Canned fruits, jams, jellies, candied fruits, fruit purees, fruit pulps.', parentCode: '04.0', level: 2, statutoryReference: 'Section 2.3.1' },
  { code: '04.2', name: 'Vegetable, Nut & Seed Products', description: 'Canned vegetables, tomato paste, vegetable puree, peanut butter, roasted nuts.', parentCode: '04.0', level: 2, statutoryReference: 'Section 2.3.2' },

  // --- Category 05.0: Confectionery ---
  { code: '05.0', name: 'Confectionery and Cocoa Products', description: 'Chocolate, cocoa powder, hard candies, toffees, chewing gum, halwa.', level: 1, statutoryReference: 'Section 2.7' },
  { code: '05.1', name: 'Cocoa and Chocolate Products', description: 'Milk chocolate, dark chocolate, white chocolate, cocoa mass, couverture.', parentCode: '05.0', level: 2, statutoryReference: 'Section 2.7.1' },
  { code: '05.2', name: 'Sugar Confectionery', description: 'Boiled sweets, lollipops, caramels, toffees, fudges, jellies.', parentCode: '05.0', level: 2, statutoryReference: 'Section 2.7.2' },
  { code: '05.3', name: 'Chewing Gum and Bubble Gum', description: 'Sugar and sugar-free chewing and bubble gums.', parentCode: '05.0', level: 2, statutoryReference: 'Section 2.7.3' },

  // --- Category 06.0: Cereals & Grains ---
  { code: '06.0', name: 'Cereals and Cereal Products', description: 'Flours, rice, whole grains, breakfast cereals, pastas, noodles, batters.', level: 1, statutoryReference: 'Section 2.4' },
  { code: '06.1', name: 'Whole and Broken Grains', description: 'Milled rice, wheat, oats, millets, barley, quinoa.', parentCode: '06.0', level: 2, statutoryReference: 'Section 2.4.1' },
  { code: '06.2', name: 'Flours and Starches', description: 'Atta, maida, sooji, besan, corn starch, arrowroot powder.', parentCode: '06.0', level: 2, statutoryReference: 'Section 2.4.2' },
  { code: '06.3', name: 'Breakfast Cereals', description: 'Cornflakes, rolled oats, muesli, puffed rice, granola.', parentCode: '06.0', level: 2, statutoryReference: 'Section 2.4.3' },
  { code: '06.4', name: 'Pastas, Noodles and Macaroni Products', description: 'Instant noodles, macaroni, vermicelli, spaghetti.', parentCode: '06.0', level: 2, statutoryReference: 'Section 2.4.4' },
  { code: '06.6', name: 'Batters and Ready Mixes', description: 'Idli/dosa wet batter, dhokla mix, gulab jamun mix.', parentCode: '06.0', level: 2, statutoryReference: 'Section 2.4.6' },

  // --- Category 07.0: Bakery ---
  { code: '07.0', name: 'Bakery Products', description: 'Bread, pav, buns, biscuits, cookies, cakes, pastries, rusks.', level: 1, statutoryReference: 'Section 2.4.15' },
  { code: '07.1', name: 'Bread and Ordinary Bakery Wares', description: 'White bread, brown bread, whole wheat bread, buns, pav.', parentCode: '07.0', level: 2, statutoryReference: 'Section 2.4.15.1' },
  { code: '07.2', name: 'Fine Bakery Wares (Biscuits & Cakes)', description: 'Cookies, cream biscuits, sponge cake, fruit cake, muffins, waffles.', parentCode: '07.0', level: 2, statutoryReference: 'Section 2.4.15.2' },

  // --- Category 08.0: Meat ---
  { code: '08.0', name: 'Meat and Meat Products', description: 'Fresh, frozen, cured, canned poultry, mutton, pork and processed meat.', level: 1, statutoryReference: 'Section 2.5' },

  // --- Category 09.0: Fish ---
  { code: '09.0', name: 'Fish and Fish Products', description: 'Fresh, canned, dried, salted fish, prawns, crustaceans.', level: 1, statutoryReference: 'Section 2.6' },

  // --- Category 10.0: Eggs ---
  { code: '10.0', name: 'Eggs and Egg Products', description: 'Fresh shell eggs, liquid egg, egg powder.', level: 1, statutoryReference: 'Section 2.8' },

  // --- Category 11.0: Sweeteners ---
  { code: '11.0', name: 'Sweeteners, Including Honey', description: 'Refined sugar, brown sugar, jaggery, glucose, honey, table-top sweeteners.', level: 1, statutoryReference: 'Section 2.7 & 2.8' },
  { code: '11.1', name: 'Refined and Raw Cane Sugars', description: 'Granulated sugar, icing sugar, bura, jaggery (gur).', parentCode: '11.0', level: 2, statutoryReference: 'Section 2.7.4' },
  { code: '11.5', name: 'Honey', description: 'Natural honey, blossom honey, honeydew honey.', parentCode: '11.0', level: 2, statutoryReference: 'Section 2.8.2' },
  { code: '11.6', name: 'Table-Top Non-Nutritive Sweeteners', description: 'Sucralose, stevia, aspartame, acesulfame K formulations.', parentCode: '11.0', level: 2, statutoryReference: 'Section 3.1.2' },

  // --- Category 12.0: Spices & Condiments ---
  { code: '12.0', name: 'Salts, Spices, Soups, Sauces & Protein Products', description: 'Table salt, iodised salt, whole/ground spices, masalas, vinegar, sauces, soups.', level: 1, statutoryReference: 'Section 2.9' },
  { code: '12.1', name: 'Salt and Salt Substitutes', description: 'Iodised salt, rock salt (sendha namak), black salt, low-sodium salt.', parentCode: '12.0', level: 2, statutoryReference: 'Section 2.9.1' },
  { code: '12.2', name: 'Herbs, Spices, Seasonings & Masalas', description: 'Turmeric, chilli, coriander, garam masala, sambhar powder, curry powder.', parentCode: '12.0', level: 2, statutoryReference: 'Section 2.9.2' },
  { code: '12.6', name: 'Sauces and Condiments', description: 'Tomato ketchup, chilli sauce, soya sauce, mustard paste, mayonnaise.', parentCode: '12.0', level: 2, statutoryReference: 'Section 2.9.3' },

  // --- Category 13.0: Special Nutritional Uses ---
  { code: '13.0', name: 'Foodstuffs for Particular Nutritional Uses', description: 'Infant formulas, baby foods, medical diets, nutraceuticals, health supplements.', level: 1, statutoryReference: 'FSS (Health Supplements and Nutraceuticals) 2022' },
  { code: '13.1', name: 'Infant Formulae & Follow-up Formulae', description: 'Infant formula milk substitutes (Strict advertising & additive bans).', parentCode: '13.0', level: 2, statutoryReference: 'IMS Act & FSS Infant Regs', isInfantExcluded: true },
  { code: '13.2', name: 'Complementary Foods for Infants', description: 'Cereal-based infant complementary foods, baby puree.', parentCode: '13.0', level: 2, statutoryReference: 'FSS Infant Regs' },
  { code: '13.6', name: 'Health Supplements & Nutraceuticals', description: 'Vitamins, minerals, amino acid pills, plant botanical extracts, protein powders.', parentCode: '13.0', level: 2, statutoryReference: 'Nutraceutical Regs 2022' },

  // --- Category 14.0: Beverages ---
  { code: '14.0', name: 'Beverages (Non-Dairy)', description: 'Packaged drinking water, fruit juices, carbonated soft drinks, tea, coffee, energy drinks.', level: 1, statutoryReference: 'Section 2.10' },
  { code: '14.1.1', name: 'Packaged Drinking Water & Mineral Water', description: 'IS 14543 Packaged drinking water and IS 13428 Natural mineral water.', parentCode: '14.0', level: 2, statutoryReference: 'Section 2.10.7' },
  { code: '14.1.2', name: 'Fruit Juices & Vegetable Juices', description: '100% pure fruit juice, concentrated fruit juice, vegetable juices.', parentCode: '14.0', level: 2, statutoryReference: 'Section 2.10.1' },
  { code: '14.1.4.1', name: 'Carbonated Water & Flavoured Soft Drinks', description: 'Colas, lemon-lime sodas, ginger ale, tonic water.', parentCode: '14.0', level: 2, statutoryReference: 'Section 2.10.6' },
  { code: '14.1.4.2', name: 'Caffeinated Beverages (Energy Drinks)', description: 'High caffeine energy beverages (145-300 ppm caffeine warning mandatory).', parentCode: '14.0', level: 2, statutoryReference: 'Section 2.10.6.2' },

  // --- Category 15.0: Savoury Snacks ---
  { code: '15.0', name: 'Ready-to-Eat Savoury Snacks', description: 'Potato chips, namkeen, bhujia, sev, extruded corn puffs, roasted nuts.', level: 1, statutoryReference: 'Section 2.12' },
  { code: '15.1', name: 'Potato, Cereal & Starch-Based Snacks', description: 'Fried potato chips, bhujia, chivda, extruded puffs, salted banana chips.', parentCode: '15.0', level: 2, statutoryReference: 'Section 2.12.1' },
  { code: '15.2', name: 'Processed Nuts and Seed Snacks', description: 'Salted roasted peanuts, masala cashews, spiced almonds.', parentCode: '15.0', level: 2, statutoryReference: 'Section 2.12.2' },

  // --- Category 16.0: Prepared Foods ---
  { code: '16.0', name: 'Prepared Foods / Ready-to-Eat Meals', description: 'RTE curry pouches, frozen parathas, ready-to-cook meal kits.', level: 1, statutoryReference: 'Section 2.13' },
];
