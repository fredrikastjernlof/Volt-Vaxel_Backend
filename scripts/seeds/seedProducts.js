require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../../config/db');
const Product = require('../../models/productsModel');

// Product seed data
const products = [
    // Electrical
    {
        articleNumber: 'EL-1001',
        name: 'Traktionsmotor',
        description: 'Elektrisk traktionsmotor för ellok',
        category: 'electrical',
        location: 'D-01',
        targetQuantity: 2,
        withdrawalClass: 'approval',
        unitPrice: 285000,
    },
    {
        articleNumber: 'EL-1002',
        name: 'Huvudströmbrytare',
        description: 'Huvudströmbrytare för högspänningssystem',
        category: 'electrical',
        location: 'C-01',
        targetQuantity: 2,
        withdrawalClass: 'approval',
        unitPrice: 125000,
    },
    {
        articleNumber: 'EL-1003',
        name: 'Kontaktor',
        description: 'Kontaktor för elektrisk kraftkrets',
        category: 'electrical',
        location: 'B-01',
        targetQuantity: 8,
        withdrawalClass: 'warehouse',
        unitPrice: 4850,
    },
    {
        articleNumber: 'EL-1004',
        name: 'Kolborste',
        description: 'Kolborste för elektrisk motor',
        category: 'electrical',
        location: 'V-01',
        targetQuantity: 80,
        withdrawalClass: 'direct',
        unitPrice: 285,
    },
    {
        articleNumber: 'EL-1005',
        name: 'Säkring 10 A',
        description: 'Säkring för elektrisk hjälpkrets',
        category: 'electrical',
        location: 'V-01',
        targetQuantity: 50,
        withdrawalClass: 'direct',
        unitPrice: 45,
    },

    // Mechanical
    {
        articleNumber: 'ME-1001',
        name: 'Hjulaxel',
        description: 'Komplett hjulaxel för ellok',
        category: 'mechanical',
        location: 'D-02',
        targetQuantity: 2,
        withdrawalClass: 'approval',
        unitPrice: 195000,
    },
    {
        articleNumber: 'ME-1002',
        name: 'Kullager',
        description: 'Kullager för roterande komponenter',
        category: 'mechanical',
        location: 'B-02',
        targetQuantity: 12,
        withdrawalClass: 'warehouse',
        unitPrice: 1450,
    },
    {
        articleNumber: 'ME-1003',
        name: 'Rullager',
        description: 'Rullager för hög mekanisk belastning',
        category: 'mechanical',
        location: 'B-03',
        targetQuantity: 8,
        withdrawalClass: 'warehouse',
        unitPrice: 3850,
    },
    {
        articleNumber: 'ME-1004',
        name: 'Kugghjul',
        description: 'Kugghjul för kraftöverföring',
        category: 'mechanical',
        location: 'C-02',
        targetQuantity: 4,
        withdrawalClass: 'warehouse',
        unitPrice: 18500,
    },
    {
        articleNumber: 'ME-1005',
        name: 'Axelkoppling',
        description: 'Mekanisk koppling för drivaxel',
        category: 'mechanical',
        location: 'C-03',
        targetQuantity: 4,
        withdrawalClass: 'warehouse',
        unitPrice: 12500,
    },

    // Pneumatic
    {
        articleNumber: 'PN-1001',
        name: 'Magnetventil',
        description: 'Elektriskt styrd tryckluftsventil',
        category: 'pneumatic',
        location: 'B-04',
        targetQuantity: 10,
        withdrawalClass: 'warehouse',
        unitPrice: 2450,
    },
    {
        articleNumber: 'PN-1002',
        name: 'Tryckluftsslang',
        description: 'Tryckluftsslang, 2 meter',
        category: 'pneumatic',
        location: 'B-05',
        targetQuantity: 20,
        withdrawalClass: 'warehouse',
        unitPrice: 395,
    },
    {
        articleNumber: 'PN-1003',
        name: 'Tryckluftsfilter',
        description: 'Filter för tryckluftssystem',
        category: 'pneumatic',
        location: 'B-06',
        targetQuantity: 15,
        withdrawalClass: 'warehouse',
        unitPrice: 685,
    },
    {
        articleNumber: 'PN-1004',
        name: 'Bromscylinder',
        description: 'Pneumatisk bromscylinder för ellok',
        category: 'pneumatic',
        location: 'C-04',
        targetQuantity: 4,
        withdrawalClass: 'approval',
        unitPrice: 28500,
    },
    {
        articleNumber: 'PN-1005',
        name: 'Snabbkoppling',
        description: 'Snabbkoppling för tryckluftsslang',
        category: 'pneumatic',
        location: 'A-01',
        targetQuantity: 30,
        withdrawalClass: 'warehouse',
        unitPrice: 125,
    },

    // Fasteners
    {
        articleNumber: 'FA-1001',
        name: 'Sexkantsskruv M12',
        description: 'Sexkantsskruv M12 x 40 mm',
        category: 'fasteners',
        location: 'V-02',
        targetQuantity: 200,
        withdrawalClass: 'direct',
        unitPrice: 4.50,
    },
    {
        articleNumber: 'FA-1002',
        name: 'Sexkantsmutter M12',
        description: 'Sexkantsmutter med M12-gänga',
        category: 'fasteners',
        location: 'V-02',
        targetQuantity: 200,
        withdrawalClass: 'direct',
        unitPrice: 2.80,
    },
    {
        articleNumber: 'FA-1003',
        name: 'Planbricka M12',
        description: 'Planbricka för M12-skruv',
        category: 'fasteners',
        location: 'V-02',
        targetQuantity: 300,
        withdrawalClass: 'direct',
        unitPrice: 1.50,
    },
    {
        articleNumber: 'FA-1004',
        name: 'Låsbricka M12',
        description: 'Låsbricka för skruvförband',
        category: 'fasteners',
        location: 'V-02',
        targetQuantity: 200,
        withdrawalClass: 'direct',
        unitPrice: 3.50,
    },
    {
        articleNumber: 'FA-1005',
        name: 'Låsring 40 mm',
        description: 'Låsring för axelmontage',
        category: 'fasteners',
        location: 'A-02',
        targetQuantity: 50,
        withdrawalClass: 'warehouse',
        unitPrice: 18.50,
    },

    // Chemicals
    {
        articleNumber: 'CH-1001',
        name: 'Lagerfett',
        description: 'Smörjfett för lager, 400 g',
        category: 'chemicals',
        location: 'V-03',
        targetQuantity: 20,
        withdrawalClass: 'direct',
        unitPrice: 185,
    },
    {
        articleNumber: 'CH-1002',
        name: 'Växellådsolja',
        description: 'Växellådsolja, 20 liter',
        category: 'chemicals',
        location: 'C-05',
        targetQuantity: 6,
        withdrawalClass: 'warehouse',
        unitPrice: 2450,
    },
    {
        articleNumber: 'CH-1003',
        name: 'Kontaktrengöring',
        description: 'Rengöringsspray för elektriska kontakter, 400 ml',
        category: 'chemicals',
        location: 'V-03',
        targetQuantity: 15,
        withdrawalClass: 'direct',
        unitPrice: 145,
    },
    {
        articleNumber: 'CH-1004',
        name: 'Gänglåsning',
        description: 'Medelstark gänglåsning, 50 ml',
        category: 'chemicals',
        location: 'V-03',
        targetQuantity: 10,
        withdrawalClass: 'direct',
        unitPrice: 295,
    },
    {
        articleNumber: 'CH-1005',
        name: 'Avfettningsmedel',
        description: 'Avfettningsmedel, 5 liter',
        category: 'chemicals',
        location: 'B-07',
        targetQuantity: 10,
        withdrawalClass: 'warehouse',
        unitPrice: 395,
    },

    // Consumables
    {
        articleNumber: 'CO-1001',
        name: 'Torkduk',
        description: 'Torkduk på rulle',
        category: 'consumables',
        location: 'V-04',
        targetQuantity: 20,
        withdrawalClass: 'direct',
        unitPrice: 195,
    },
    {
        articleNumber: 'CO-1002',
        name: 'Rengöringstrasa',
        description: 'Förpackning med rengöringstrasor',
        category: 'consumables',
        location: 'V-04',
        targetQuantity: 20,
        withdrawalClass: 'direct',
        unitPrice: 145,
    },
    {
        articleNumber: 'CO-1003',
        name: 'Slippapper P120',
        description: 'Slippapper för manuell bearbetning',
        category: 'consumables',
        location: 'V-04',
        targetQuantity: 100,
        withdrawalClass: 'direct',
        unitPrice: 12.50,
    },
    {
        articleNumber: 'CO-1004',
        name: 'Buntband 200 mm',
        description: 'Buntband av svart nylon',
        category: 'consumables',
        location: 'V-05',
        targetQuantity: 500,
        withdrawalClass: 'direct',
        unitPrice: 1.80,
    },
    {
        articleNumber: 'CO-1005',
        name: 'Isoleringstejp',
        description: 'Svart elektrisk isoleringstejp',
        category: 'consumables',
        location: 'V-05',
        targetQuantity: 30,
        withdrawalClass: 'direct',
        unitPrice: 35,
    },

    // Other
    {
        articleNumber: 'OT-1001',
        name: 'Märkskylt',
        description: 'Märkskylt för komponentidentifiering',
        category: 'other',
        location: 'A-03',
        targetQuantity: 50,
        withdrawalClass: 'warehouse',
        unitPrice: 45,
    },
    {
        articleNumber: 'OT-1002',
        name: 'Kabelmärkning',
        description: 'Förpackning med kabelmärken',
        category: 'other',
        location: 'V-05',
        targetQuantity: 20,
        withdrawalClass: 'direct',
        unitPrice: 85,
    },
    {
        articleNumber: 'OT-1003',
        name: 'Varningsdekal',
        description: 'Varningsdekal för elektrisk spänning',
        category: 'other',
        location: 'A-04',
        targetQuantity: 30,
        withdrawalClass: 'warehouse',
        unitPrice: 35,
    },
    {
        articleNumber: 'OT-1004',
        name: 'Skyddspropp',
        description: 'Skyddspropp för öppna anslutningar',
        category: 'other',
        location: 'A-05',
        targetQuantity: 100,
        withdrawalClass: 'warehouse',
        unitPrice: 8.50,
    },
    {
        articleNumber: 'OT-1005',
        name: 'Kabelskydd',
        description: 'Skyddsslang för elektriska kablar, 1 meter',
        category: 'other',
        location: 'B-08',
        targetQuantity: 30,
        withdrawalClass: 'warehouse',
        unitPrice: 95,
    },
];

// Seed products
const seedProducts = async () => {
    try {
        await connectDB();

        let created = 0;
        let skipped = 0;

        for (const product of products) {
            const existingProduct = await Product.findOne({
                articleNumber: product.articleNumber,
            });

            if (existingProduct) {
                skipped++;
                continue;
            }

            await Product.create(product);
            created++;
        }

        console.log('Product seeding completed');
        console.log(`Created: ${created}`);
        console.log(`Skipped: ${skipped}`);

    } catch (error) {
        console.error('Failed to seed products:', error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

seedProducts();