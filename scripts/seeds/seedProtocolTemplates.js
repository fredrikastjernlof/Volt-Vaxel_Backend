require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../../config/db');
const ProtocolTemplate = require('../../models/protocolTemplatesModel');


const motorReplacementSteps = [
    { stepNumber: 1, description: 'Kontrollera arbetsorder och gällande arbetsinstruktion.' },
    { stepNumber: 2, description: 'Verifiera att loket är säkrat och spänningslöst enligt gällande säkerhetsrutiner.' },
    { stepNumber: 3, description: 'Dokumentera befintlig traktionsmotors serienummer.' },
    { stepNumber: 4, description: 'Kontrollera att samtliga berörda kabelanslutningar är frånkopplade inför korglyft.' },
    { stepNumber: 5, description: 'Kontrollera att samtliga berörda luftslangar är frånkopplade inför korglyft.' },
    { stepNumber: 6, description: 'Inspektera lyftare 1 inför korglyft.' },
    { stepNumber: 7, description: 'Inspektera lyftare 2 inför korglyft.' },
    { stepNumber: 8, description: 'Inspektera lyftare 3 inför korglyft.' },
    { stepNumber: 9, description: 'Inspektera lyftare 4 inför korglyft.' },
    { stepNumber: 10, description: 'Verifiera att samtliga säkerhetskontroller inför korglyft är genomförda.' },
    { stepNumber: 11, description: 'Bekräfta genomfört korglyft enligt gällande lyftinstruktion.' },
    { stepNumber: 12, description: 'Bekräfta demontering av befintlig traktionsmotor.' },
    { stepNumber: 13, description: 'Dokumentera ersättningsmotorns serienummer.' },
    { stepNumber: 14, description: 'Bekräfta montering av ersättningsmotor enligt arbetsinstruktion.' },
    { stepNumber: 15, description: 'Verifiera genomförda säkerhetskontroller inför återmontering av lokkorg.' },
    { stepNumber: 16, description: 'Bekräfta återmontering av lokkorg på boggier.' },
    { stepNumber: 17, description: 'Kontrollera återanslutning av kablar.' },
    { stepNumber: 18, description: 'Kontrollera återanslutning av luftslangar.' },
    { stepNumber: 19, description: 'Dokumentera genomförd funktionskontroll.' },
    { stepNumber: 20, description: 'Genomför och dokumentera slutkontroll.' },
];

const axleReplacementSteps = [
    { stepNumber: 1, description: 'Kontrollera arbetsorder och gällande arbetsinstruktion.' },
    { stepNumber: 2, description: 'Verifiera att loket är säkrat och spänningslöst enligt gällande säkerhetsrutiner.' },
    { stepNumber: 3, description: 'Dokumentera befintlig hjulaxels identitet.' },
    { stepNumber: 4, description: 'Kontrollera att samtliga berörda kabelanslutningar är frånkopplade inför korglyft.' },
    { stepNumber: 5, description: 'Kontrollera att samtliga berörda luftslangar är frånkopplade inför korglyft.' },
    { stepNumber: 6, description: 'Inspektera lyftare 1 inför korglyft.' },
    { stepNumber: 7, description: 'Inspektera lyftare 2 inför korglyft.' },
    { stepNumber: 8, description: 'Inspektera lyftare 3 inför korglyft.' },
    { stepNumber: 9, description: 'Inspektera lyftare 4 inför korglyft.' },
    { stepNumber: 10, description: 'Verifiera att samtliga säkerhetskontroller inför korglyft är genomförda.' },
    { stepNumber: 11, description: 'Bekräfta genomfört korglyft enligt gällande lyftinstruktion.' },
    { stepNumber: 12, description: 'Bekräfta demontering av befintlig hjulaxel.' },
    { stepNumber: 13, description: 'Dokumentera ersättningsaxelns identitet.' },
    { stepNumber: 14, description: 'Verifiera att ersättningsaxeln är godkänd för aktuell lokindivid enligt gällande teknisk dokumentation.' },
    { stepNumber: 15, description: 'Bekräfta montering av ersättningsaxel enligt arbetsinstruktion.' },
    { stepNumber: 16, description: 'Dokumentera genomförda kontroller av hjulaxel och boggi.' },
    { stepNumber: 17, description: 'Verifiera genomförda säkerhetskontroller inför återmontering av lokkorg.' },
    { stepNumber: 18, description: 'Bekräfta återmontering av lokkorg på boggier.' },
    { stepNumber: 19, description: 'Kontrollera återanslutning av kablar.' },
    { stepNumber: 20, description: 'Kontrollera återanslutning av luftslangar.' },
    { stepNumber: 21, description: 'Dokumentera genomförd funktionskontroll.' },
    { stepNumber: 22, description: 'Genomför och dokumentera slutkontroll.' },
];

const postLocomotiveAxleSteps = axleReplacementSteps.map(step =>
    step.stepNumber === 14
        ? {
            ...step,
            description: 'Verifiera att ersättningsaxeln har helgjutna hjul och är godkänd för aktuell lokindivid och dess högsta tillåtna hastighet på 160 km/h enligt gällande teknisk dokumentation.'
        }
        : { ...step }
);

const circuitBreakerReplacementSteps = [
    { stepNumber: 1, description: 'Kontrollera arbetsorder och gällande arbetsinstruktion.' },
    { stepNumber: 2, description: 'Verifiera att loket är säkrat och spänningslöst enligt gällande säkerhetsrutiner.' },
    { stepNumber: 3, description: 'Dokumentera befintlig huvudströmbrytares serienummer.' },
    { stepNumber: 4, description: 'Kontrollera att berörda kabelanslutningar i huvudtransformatorn är frånkopplade enligt arbetsinstruktion.' },
    { stepNumber: 5, description: 'Verifiera att säkerhetsåtgärder för att förhindra oljeutsläpp från huvudtransformatorn är genomförda.' },
    { stepNumber: 6, description: 'Kontrollera lyftutrustning inför taklyft.' },
    { stepNumber: 7, description: 'Verifiera att samtliga säkerhetskontroller inför taklyft är genomförda.' },
    { stepNumber: 8, description: 'Bekräfta genomfört taklyft enligt gällande lyftinstruktion.' },
    { stepNumber: 9, description: 'Bekräfta demontering av befintlig huvudströmbrytare.' },
    { stepNumber: 10, description: 'Dokumentera ersättningsbrytarens serienummer.' },
    { stepNumber: 11, description: 'Dokumentera genomfört tryckluftsprov av ersättningsbrytaren.' },
    { stepNumber: 12, description: 'Verifiera godkänd täthetskontroll enligt gällande provningsinstruktion.' },
    { stepNumber: 13, description: 'Verifiera godkänt funktionsprov av huvudströmbrytaren före montering.' },
    { stepNumber: 14, description: 'Bekräfta montering av godkänd ersättningsbrytare.' },
    { stepNumber: 15, description: 'Verifiera genomförda säkerhetskontroller inför återmontering av tak.' },
    { stepNumber: 16, description: 'Bekräfta återmontering av tak enligt arbetsinstruktion.' },
    { stepNumber: 17, description: 'Kontrollera återanslutning av berörda kablar i huvudtransformatorn.' },
    { stepNumber: 18, description: 'Kontrollera huvudtransformatorn med avseende på oljeläckage.' },
    { stepNumber: 19, description: 'Dokumentera genomförd funktionskontroll.' },
    { stepNumber: 20, description: 'Genomför och dokumentera slutkontroll.' },
];

// Protocol template seed data
const protocolTemplates = [
    {
        name: 'Motorbyte Rc',
        description: 'Protokoll för byte av traktionsmotor på Rc-lok.',
        component: 'Traktionsmotor',
        steps: motorReplacementSteps,
    },
    {
        name: 'Motorbyte Rd',
        description: 'Protokoll för byte av traktionsmotor på Rd-lok.',
        component: 'Traktionsmotor',
        steps: motorReplacementSteps,
    },
    {
        name: 'Axelbyte Rc',
        description: 'Protokoll för byte av hjulaxel på Rc-lok.',
        component: 'Hjulaxel',
        steps: axleReplacementSteps,
    },
    {
        name: 'Axelbyte Rd',
        description: 'Protokoll för byte av hjulaxel på Rd-lok.',
        component: 'Hjulaxel',
        steps: axleReplacementSteps,
    },
    {
        name: 'Axelbyte Rc - Postlok',
        description: 'Protokoll för byte av hjulaxel på Postlok av Rc-typ.',
        component: 'Hjulaxel',
        steps: postLocomotiveAxleSteps,
    },
    {
        name: 'Huvudströmbrytarbyte Rc',
        description: 'Protokoll för byte av huvudströmbrytare på Rc-lok.',
        component: 'Huvudströmbrytare',
        steps: circuitBreakerReplacementSteps,
    },
    {
        name: 'Huvudströmbrytarbyte Rd',
        description: 'Protokoll för byte av huvudströmbrytare på Rd-lok.',
        component: 'Huvudströmbrytare',
        steps: circuitBreakerReplacementSteps,
    },
];

// Seed protocol templates
const seedProtocolTemplates = async () => {
    try {
        await connectDB();

        let created = 0;
        let skipped = 0;

        for (const template of protocolTemplates) {
            const existingTemplate = await ProtocolTemplate.findOne({
                name: template.name,
                component: template.component,
            });

            if (existingTemplate) {
                skipped++;
                continue;
            }

            await ProtocolTemplate.create(template);
            created++;
        }

        console.log('Protocol template seeding completed.');
        console.log(`Created: ${created}`);
        console.log(`Skipped: ${skipped}`);
    } catch (error) {
        console.error('Failed to seed protocol templates:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seedProtocolTemplates();